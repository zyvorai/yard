# Managed PostgreSQL for Yard on Azure (Flexible Server, private access).
terraform {
  required_version = ">= 1.5"
  required_providers {
    azurerm = { source = "hashicorp/azurerm", version = ">= 3.100" }
    random  = { source = "hashicorp/random", version = ">= 3.5" }
  }
}

variable "name" {
  type    = string
  default = "yard"
}
variable "resource_group_name" { type = string }
variable "location" { type = string }
variable "delegated_subnet_id" {
  type        = string
  description = "Subnet delegated to Microsoft.DBforPostgreSQL/flexibleServers."
}
variable "private_dns_zone_id" {
  type        = string
  description = "Private DNS zone privatelink.postgres.database.azure.com linked to the VNet."
}
variable "sku_name" {
  type    = string
  default = "GP_Standard_D2s_v3"
}
variable "storage_mb" {
  type    = number
  default = 65536
}

resource "random_password" "db" {
  length  = 32
  special = false
}

resource "azurerm_postgresql_flexible_server" "this" {
  name                          = var.name
  resource_group_name           = var.resource_group_name
  location                      = var.location
  version                       = "16"
  sku_name                      = var.sku_name
  storage_mb                    = var.storage_mb
  administrator_login           = "yard"
  administrator_password        = random_password.db.result
  delegated_subnet_id           = var.delegated_subnet_id
  private_dns_zone_id           = var.private_dns_zone_id
  public_network_access_enabled = false
  backup_retention_days         = 14
  geo_redundant_backup_enabled  = true

  high_availability {
    mode = "ZoneRedundant"
  }
}

resource "azurerm_postgresql_flexible_server_database" "yard" {
  name      = "yard"
  server_id = azurerm_postgresql_flexible_server.this.id
  charset   = "UTF8"
  collation = "en_US.utf8"
}

output "database_url" {
  description = "Value for YARD_DATABASE_URL (store it in a Secret under the key database-url)."
  value       = "postgres://yard:${random_password.db.result}@${azurerm_postgresql_flexible_server.this.fqdn}:5432/yard?sslmode=require"
  sensitive   = true
}
