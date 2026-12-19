---
sidebar_position: 3
title: Cloud
---

# Run Yard in the cloud

Yard runs on any Kubernetes cluster with the Helm chart at `deploy/helm/yard`.
For cloud use you want three things: a managed Postgres, a way to keep secrets
out of values files, and an ingress with TLS. This page covers each, and what
is not done yet.

## What is supported today

| Need | How |
| --- | --- |
| Managed database | Postgres through `databaseUrl` (RDS, Cloud SQL, Azure Flexible Server). Terraform modules for all three are in `deploy/terraform`. |
| Several replicas | Needs Postgres. The chart refuses more than one replica on SQLite. |
| Secrets | `existingSecret` reads `secret-key`, `database-url` and `oidc-client-secret` from a Secret you manage (External Secrets, CSI driver, sealed secrets). |
| Ingress and TLS | `ingress.*`, with your own controller and certificate manager. |
| Workload identity | `serviceAccount.create` with `serviceAccount.annotations`. |
| Disruption and scaling | `podDisruptionBudget.*` and `autoscaling.*` (HPA on CPU; needs a metrics-server). |

## Not supported yet

- **Object storage for attachments.** Files attached to assets and work orders are written to
  `YARD_DATA_DIR` on a local volume. With more than one replica, that directory must be a shared
  `ReadWriteMany` volume (EFS, Filestore, Azure Files) or the replicas will not see each other's files.
  Storing them in S3, GCS or Azure Blob would need a code change.
- **Terraform for the cluster, network and DNS.** The modules create the database only.
- **Scheduled backups to a bucket.** Use your cloud's managed backups for the database
  (the Terraform modules turn them on) and the `scripts/backup.sh` flow described in [Deploy](./deploy).
- **ServiceMonitor and NetworkPolicy templates.**

## Before you start: the container image

The chart's default image, `ghcr.io/zyvorai/yard`, is not pullable anonymously (the registry answered 403 when tested),
and the v0.2.0 release publishes binaries, not a container image. Build the image from `deploy/docker/Dockerfile`,
push it to your own registry, and set `image.repository` and `image.tag`. The first start can take a minute or more
while the database is created and a workspace is seeded; the chart's `startupProbe` allows up to five minutes.

If you run the pod as a non-root user with a persistent volume, set `podSecurityContext.fsGroup` (and `runAsUser`)
so the volume is writable by that user. This was tested with a pinned user id 10001; the image's default user was not.

## 1. Create the database

Pick the module for your cloud. Each one creates a private, encrypted Postgres 16 with a
generated password and backups on, and prints a `database_url`.

```bash
cd deploy/terraform/aws        # or gcp, azure
tofu init && tofu apply -var vpc_id=... -var 'subnet_ids=[...]' -var 'allowed_security_group_ids=[...]'
```

The modules take the network as input and do not create a cluster. They default to a multi-zone
database and deletion protection; both can be turned off for tests. They are checked with
`tofu validate` only; they have not been applied to a real account by the Yard project.

## 2. Create the secret

```bash
kubectl create secret generic yard-secrets \
  --from-literal=secret-key="$(openssl rand -base64 32)" \
  --from-literal=database-url="$(tofu output -raw database_url)"
```

## 3. Install

```bash
helm upgrade --install yard ./deploy/helm/yard \
  --set mode=production \
  --set publicUrl=https://yard.example.com \
  --set existingSecret=yard-secrets \
  --set replicaCount=2 \
  --set persistence.enabled=false \
  --set podDisruptionBudget.enabled=true \
  --set ingress.enabled=true --set ingress.className=nginx \
  --set 'ingress.hosts[0].host=yard.example.com'
```

With `persistence.enabled=false`, attachments are lost when a pod restarts. For attachments that must
survive and be shared, set `persistence.accessMode=ReadWriteMany` and a `persistence.storageClass`
backed by a shared file service instead.

## Checks the chart makes for you

- More than one replica or autoscaling with SQLite is rejected.
- More than one replica on a `ReadWriteOnce` volume is rejected.
- A `ReadWriteOnce` volume uses the `Recreate` strategy so a rollout cannot deadlock on the volume.
- Containers drop all capabilities, forbid privilege escalation and use the runtime default seccomp profile.
  The pod's user is not forced to non-root because the image's `yard` user has no pinned numeric id;
  pin one with `podSecurityContext` if your policy requires it.
