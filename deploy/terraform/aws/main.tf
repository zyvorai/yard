# Managed PostgreSQL for Yard on AWS (RDS). Creates the database and a
# generated password; it does not create a cluster or network.
terraform {
  required_version = ">= 1.5"
  required_providers {
    aws    = { source = "hashicorp/aws", version = ">= 5.0" }
    random = { source = "hashicorp/random", version = ">= 3.5" }
  }
}

variable "name" {
  type    = string
  default = "yard"
}
variable "vpc_id" { type = string }
variable "subnet_ids" {
  type        = list(string)
  description = "Private subnets (at least two, in different zones) for the database."
}
variable "allowed_security_group_ids" {
  type        = list(string)
  description = "Security groups allowed to reach Postgres (for example the cluster node group)."
}
variable "instance_class" {
  type    = string
  default = "db.t4g.medium"
}
variable "allocated_storage_gb" {
  type    = number
  default = 50
}
variable "multi_az" {
  type    = bool
  default = true
}
variable "deletion_protection" {
  type    = bool
  default = true
}

resource "random_password" "db" {
  length  = 32
  special = false
}

resource "aws_db_subnet_group" "this" {
  name       = var.name
  subnet_ids = var.subnet_ids
}

resource "aws_security_group" "db" {
  name        = "${var.name}-db"
  description = "Yard Postgres"
  vpc_id      = var.vpc_id
}

resource "aws_vpc_security_group_ingress_rule" "from_allowed" {
  for_each                     = toset(var.allowed_security_group_ids)
  security_group_id            = aws_security_group.db.id
  referenced_security_group_id = each.value
  ip_protocol                  = "tcp"
  from_port                    = 5432
  to_port                      = 5432
}

resource "aws_db_instance" "this" {
  identifier                      = var.name
  engine                          = "postgres"
  engine_version                  = "16"
  instance_class                  = var.instance_class
  allocated_storage               = var.allocated_storage_gb
  storage_encrypted               = true
  db_name                         = "yard"
  username                        = "yard"
  password                        = random_password.db.result
  db_subnet_group_name            = aws_db_subnet_group.this.name
  vpc_security_group_ids          = [aws_security_group.db.id]
  multi_az                        = var.multi_az
  publicly_accessible             = false
  backup_retention_period         = 14
  deletion_protection             = var.deletion_protection
  skip_final_snapshot             = false
  final_snapshot_identifier       = "${var.name}-final"
  auto_minor_version_upgrade      = true
  performance_insights_enabled    = true
  enabled_cloudwatch_logs_exports = ["postgresql"]
}

output "database_url" {
  description = "Value for YARD_DATABASE_URL (store it in a Secret under the key database-url)."
  value       = "postgres://yard:${random_password.db.result}@${aws_db_instance.this.address}:5432/yard?sslmode=require"
  sensitive   = true
}
