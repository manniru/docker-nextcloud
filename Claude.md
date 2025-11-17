# Docker Nextcloud

A minimal, production-ready Docker image for Nextcloud based on Alpine Linux with PHP 7.2 and Nginx.

## Project Overview

This project provides an easy-to-use Docker image for Nextcloud, the community fork of OwnCloud. The image is designed to be lightweight, secure, and production-ready with built-in support for caching (APCu, Redis), LDAP, and automated cron jobs.

## Architecture

### Base Stack
- **Base Image**: PHP 7.2 FPM on Alpine Linux
- **Web Server**: Nginx
- **Process Manager**: SupervisorD
- **PHP Caching**: APCu (pre-configured)
- **Session Storage**: Redis support
- **Background Jobs**: Cron (runs every 15 minutes)
- **Init System**: Tini

### Key Features
- GPG signature verification during build
- Automatic permissions management
- Persistent storage for data, config, and apps
- Support for MySQL/MariaDB and PostgreSQL
- File upload support up to 10GB
- LDAP authentication support
- Automatic app updates on container start

## Project Structure

```
docker-nextcloud/
├── Dockerfile              # Main container definition
├── Makefile               # Build automation
├── docker-compose.yml     # Docker Compose configuration
├── README.md              # User documentation
└── root/                  # Files copied into container
    ├── etc/
    │   ├── nginx/         # Nginx configuration
    │   ├── periodic/      # Cron job definitions
    │   └── supervisord.conf
    ├── opt/
    │   └── nextcloud/
    │       └── config/    # Docker-specific Nextcloud config
    └── usr/
        └── local/
            ├── bin/
            │   ├── run.sh # Container entrypoint script
            │   └── occ    # Nextcloud CLI wrapper
            └── etc/
                └── php-fpm.conf
```

## Build Process

### Build Arguments
- `NEXTCLOUD_VERSION`: Version of Nextcloud to install (default: 14.0.3)
- `NEXTCLOUD_GPG`: GPG fingerprint for signature verification
- `UID`: User ID for the nextcloud user (default: 1501)
- `GID`: Group ID for the nextcloud user (default: 1501)
- `BUILD_DATE`: Build timestamp (auto-generated)
- `VCS_REF`: Git commit hash (auto-generated)

### Building the Image

**Using Make (recommended):**
```bash
make
```

This runs:
```bash
docker build \
  --build-arg VCS_REF=$(git rev-parse --short HEAD) \
  --build-arg BUILD_DATE=$(date -u +"%Y-%m-%dT%H:%M:%SZ") \
  .
```

**Custom Build:**
```bash
docker build \
  --build-arg NEXTCLOUD_VERSION=14.0.3 \
  --build-arg UID=1000 \
  --build-arg GID=1000 \
  -t rootlogin/nextcloud .
```

## Configuration

### Volume Mounts
- `/data` - Persistent storage containing:
  - `/data/config` - Nextcloud configuration files
  - `/data/data` - User data and files
  - `/data/tmp` - Temporary files
  - `/data/userapps` - User-installed apps

### Exposed Ports
- `80` - HTTP (Nginx web server)

### Environment Variables
The image uses sensible defaults and doesn't require environment variables. Database connection and other settings are configured through Nextcloud's web installer or the `occ` command.

## Usage

### Standalone Mode
```bash
docker pull rootlogin/nextcloud
docker run -d --name nextcloud \
  -p 80:80 \
  -v /path/to/data:/data \
  rootlogin/nextcloud
```

### With Database (Recommended)
```bash
# Start MariaDB
docker run -d --name nextcloud_db \
  -v /path/to/db:/var/lib/mysql \
  -e MYSQL_ROOT_PASSWORD=secure_password \
  -e MYSQL_DATABASE=nextcloud \
  -e MYSQL_USER=nextcloud \
  -e MYSQL_PASSWORD=secure_password \
  mariadb:10

# Start Nextcloud
docker run -d --name nextcloud \
  --link nextcloud_db:nextcloud_db \
  -p 80:80 \
  -v /path/to/data:/data \
  rootlogin/nextcloud
```

### Using Docker Compose
```bash
docker-compose up -d
```

### Running OCC Commands
```bash
docker exec -ti nextcloud occ <command>
```

Examples:
```bash
# Enable maintenance mode
docker exec -ti nextcloud occ maintenance:mode --on

# Run upgrade
docker exec -ti nextcloud occ upgrade

# List apps
docker exec -ti nextcloud occ app:list
```

## Container Startup Process

The `run.sh` entrypoint script (root/usr/local/bin/run.sh:1):

1. **Migration**: Migrates old app structure if needed
2. **Directory Setup**: Creates required directories in /data
3. **Configuration**: Copies default configs to /data/config
4. **Symbolic Links**: Links data directories to /opt/nextcloud
5. **Permissions**: Sets ownership to nextcloud:nextcloud
6. **Supervisor Start**: Launches supervisord to manage processes

### Managed Processes (SupervisorD)
- PHP-FPM
- Nginx
- Cron

## PHP Extensions

The following PHP extensions are installed:
- gd (image processing)
- exif (image metadata)
- intl (internationalization)
- mbstring (multibyte string handling)
- ldap (LDAP authentication)
- mysqli, pdo_mysql (MySQL support)
- pdo_pgsql, pgsql (PostgreSQL support)
- zip (archive handling)
- opcache (PHP opcode cache)
- pcntl (process control)

PECL Extensions:
- APCu 5.1.12 (user cache)
- mcrypt 1.0.1 (encryption)
- memcached 3.0.4 (caching)
- redis 4.1.1 (caching/sessions)

## Security Considerations

### GPG Verification
The build process verifies:
1. SHA256 checksum of the download
2. GPG signature authenticity
3. GPG fingerprint matches expected value

### User Permissions
- Runs as non-root user (nextcloud:nextcloud)
- Configurable UID/GID for host permission matching

### Production Deployment
- Use behind a reverse proxy (Nginx, Traefik, etc.)
- Enable HTTPS/TLS at the proxy level
- Configure appropriate security headers
- Regular backups of /data volume

## Development

### Modifying the Image

1. Clone the repository
2. Edit Dockerfile or root/ files
3. Build: `make` or `docker build .`
4. Test with volume mounts

### Testing

```bash
# Build
make

# Run with test data
docker run -d --name test-nextcloud \
  -p 8080:80 \
  -v $(pwd)/test-data:/data \
  rootlogin/nextcloud

# Check logs
docker logs -f test-nextcloud

# Access container
docker exec -it test-nextcloud /bin/bash

# Cleanup
docker stop test-nextcloud
docker rm test-nextcloud
```

## Troubleshooting

### Slow Startup
The container resets permissions on /data during startup. Large data volumes will increase startup time.

### Database Connection Issues
- Ensure database container is running
- Verify network connectivity
- Check database credentials in Nextcloud config

### Permission Errors
- Match container UID/GID with host filesystem
- Rebuild with custom UID/GID:
  ```bash
  docker build --build-arg UID=1000 --build-arg GID=1000 .
  ```

### App Installation Issues
User-installed apps are stored in `/data/userapps`, which persists across container updates.

## Migrating from OwnCloud

1. Enable maintenance mode on OwnCloud
2. Create new data directory structure
3. Copy config.php to /data/config/
4. Copy data folder to /data/data
5. Start container
6. Run: `docker exec nextcloud occ upgrade`
7. Disable maintenance mode

## Tags and Versions

- `latest`: Latest stable Nextcloud version
- `X.X.X`: Specific version tags (e.g., 14.0.3)
- `develop`: Development branch (may be unstable)

## References

- Dockerfile: Root level container definition
- Makefile:4 - Build command
- root/usr/local/bin/run.sh:1 - Entrypoint script
- root/etc/supervisord.conf - Process management
- root/etc/nginx/nginx.conf - Web server config

## License

GPL - See repository for details

## Maintainer

Simon Erhardt <hello@rootlogin.ch>

## Links

- GitHub: https://github.com/chrootLogin/docker-nextcloud
- Docker Hub: rootlogin/nextcloud
- Quay.io: quay.io/repository/rootlogin/nextcloud
- Nextcloud: https://nextcloud.com
