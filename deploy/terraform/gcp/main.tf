# Managed PostgreSQL for Yard on Google Cloud (Cloud SQL, private IP).
terraform {
  required_version = ">= 1.5"
  required_providers {
    google = { source = "hashicorp/google", version = ">= 5.0" }
    random = { source = "hashicorp/random", version = ">= 3.5" }
  }
}

variable "name" {
  type    = string
  default = "yard"
}
variable "project" { type = string }
variable "region" { type = string }
variable "network_self_link" {
  type        = string
  description = "VPC with private services access already configured."
}
variable "tier" {
  type    = string
  default = "db-custom-2-7680"
}
variable "high_availability" {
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

resource "google_sql_database_instance" "this" {
  project             = var.project
  name                = var.name
  region              = var.region
  database_version    = "POSTGRES_16"
  deletion_protection = var.deletion_protection

  settings {
    tier              = var.tier
    availability_type = var.high_availability ? "REGIONAL" : "ZONAL"
    disk_autoresize   = true

    ip_configuration {
      ipv4_enabled    = false
      private_network = var.network_self_link
      ssl_mode        = "ENCRYPTED_ONLY"
    }
    backup_configuration {
      enabled                        = true
      point_in_time_recovery_enabled = true
    }
  }
}

resource "google_sql_database" "yard" {
  project  = var.project
  name     = "yard"
  instance = google_sql_database_instance.this.name
}

resource "google_sql_user" "yard" {
  project  = var.project
  name     = "yard"
  instance = google_sql_database_instance.this.name
  password = random_password.db.result
}

output "database_url" {
  description = "Value for YARD_DATABASE_URL (store it in a Secret under the key database-url)."
  value       = "postgres://yard:${random_password.db.result}@${google_sql_database_instance.this.private_ip_address}:5432/yard?sslmode=require"
  sensitive   = true
}
