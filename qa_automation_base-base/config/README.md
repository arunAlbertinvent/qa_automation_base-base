# Environment Configuration

This framework uses unified configuration files for each environment.

## Configuration Files

### `dev_config.env`
- **WEB DATA**: Development UI configuration
- **API DATA**: Development API configuration

### `stage_config.env`
- **WEB DATA**: Staging UI configuration  
- **API DATA**: Staging API configuration

## Usage

### Default Environment (Stage)
```bash
npx playwright test tests/web/login-logout.spec.js
```

### Specify Environment (Dev)
```bash
# PowerShell
$env:ENV="dev"; npx playwright test tests/web/login-logout.spec.js

# Bash/Linux
ENV=dev npx playwright test tests/web/login-logout.spec.js
```

### Specify Environment (Stage)
```bash
# PowerShell
$env:ENV="stage"; npx playwright test tests/web/login-logout.spec.js

# Bash/Linux
ENV=stage npx playwright test tests/web/login-logout.spec.js
```

## Configuration Variables

### Web Variables
- `BASE_URL`: Application URL
- `email`: Login email
- `CODE`: Login authentication code

### API Variables
- `BASE_URL_API`: API base URL
- `JWT_TOKEN`: Authentication token (auto-generated)
- `API_USERNAME`: API username
- `API_PASSWORD`: API password

## Adding New Environments

1. Create new config file: `{env}_config.env`
2. Add WEB DATA and API DATA sections
3. Use with: `ENV={env} npx playwright test ...`
