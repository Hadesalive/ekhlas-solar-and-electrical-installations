#!/bin/bash

# =====================================================
# UPS Systems Rescue - Database Setup Script
# =====================================================
# This script automates the database setup process
# =====================================================

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
DB_NAME="ups_systems_rescue"
DB_USER="ups_user"
DB_PASSWORD="ups_password_2024"
DB_HOST="localhost"
DB_PORT="5432"

echo -e "${BLUE}=====================================================${NC}"
echo -e "${BLUE}  UPS Systems Rescue - Database Setup Script${NC}"
echo -e "${BLUE}=====================================================${NC}"
echo ""

# Function to print colored output
print_status() {
    echo -e "${GREEN}✓${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_info() {
    echo -e "${BLUE}ℹ${NC} $1"
}

# Check if PostgreSQL is installed
check_postgres() {
    if ! command -v psql &> /dev/null; then
        print_error "PostgreSQL is not installed or not in PATH"
        echo "Please install PostgreSQL first:"
        echo "  macOS: brew install postgresql"
        echo "  Ubuntu: sudo apt-get install postgresql postgresql-contrib"
        echo "  CentOS: sudo yum install postgresql postgresql-server"
        exit 1
    fi
    print_status "PostgreSQL is installed"
}

# Check if PostgreSQL service is running
check_postgres_service() {
    if ! pg_isready -h $DB_HOST -p $DB_PORT &> /dev/null; then
        print_error "PostgreSQL service is not running on $DB_HOST:$DB_PORT"
        echo "Please start PostgreSQL service first:"
        echo "  macOS: brew services start postgresql"
        echo "  Ubuntu: sudo systemctl start postgresql"
        echo "  CentOS: sudo systemctl start postgresql"
        exit 1
    fi
    print_status "PostgreSQL service is running"
}

# Create database user
create_user() {
    print_info "Creating database user..."
    
    if psql -h $DB_HOST -p $DB_PORT -U postgres -c "SELECT 1 FROM pg_roles WHERE rolname='$DB_USER'" | grep -q 1; then
        print_warning "User $DB_USER already exists"
    else
        psql -h $DB_HOST -p $DB_PORT -U postgres -c "CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';" || {
            print_error "Failed to create user. You may need to run as postgres user or use sudo"
            exit 1
        }
        print_status "Database user created"
    fi
}

# Create database
create_database() {
    print_info "Creating database..."
    
    if psql -h $DB_HOST -p $DB_PORT -U postgres -lqt | cut -d \| -f 1 | grep -qw $DB_NAME; then
        print_warning "Database $DB_NAME already exists"
        read -p "Do you want to drop and recreate it? (y/N): " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            psql -h $DB_HOST -p $DB_PORT -U postgres -c "DROP DATABASE $DB_NAME;"
            print_status "Existing database dropped"
        else
            print_info "Using existing database"
            return
        fi
    fi
    
    psql -h $DB_HOST -p $DB_PORT -U postgres -c "CREATE DATABASE $DB_NAME OWNER $DB_USER;" || {
        print_error "Failed to create database"
        exit 1
    }
    print_status "Database created"
}

# Grant permissions
grant_permissions() {
    print_info "Granting permissions..."
    
    psql -h $DB_HOST -p $DB_PORT -U postgres -d $DB_NAME -c "
        GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;
        GRANT ALL PRIVILEGES ON SCHEMA public TO $DB_USER;
        GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO $DB_USER;
        GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO $DB_USER;
        ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO $DB_USER;
        ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO $DB_USER;
    " || {
        print_error "Failed to grant permissions"
        exit 1
    }
    print_status "Permissions granted"
}

# Run schema
run_schema() {
    print_info "Running database schema..."
    
    if [ ! -f "schema.sql" ]; then
        print_error "schema.sql not found in current directory"
        exit 1
    fi
    
    psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f schema.sql || {
        print_error "Failed to run schema"
        exit 1
    }
    print_status "Database schema applied"
}

# Run sample data
run_sample_data() {
    print_info "Populating with sample data..."
    
    if [ ! -f "sample_data.sql" ]; then
        print_error "sample_data.sql not found in current directory"
        exit 1
    fi
    
    psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f sample_data.sql || {
        print_error "Failed to populate sample data"
        exit 1
    }
    print_status "Sample data populated"
}

# Verify setup
verify_setup() {
    print_info "Verifying database setup..."
    
    # Check tables
    TABLE_COUNT=$(psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" | xargs)
    
    # Check views
    VIEW_COUNT=$(psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM information_schema.views WHERE table_schema = 'public';" | xargs)
    
    print_status "Database setup complete!"
    echo "  Tables created: $TABLE_COUNT"
    echo "  Views created: $VIEW_COUNT"
    echo ""
}

# Create environment file
create_env_file() {
    print_info "Creating environment file..."
    
    cat > .env.local << EOF
# Database Configuration
DATABASE_URL="postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME"

# Database Connection Details
DB_HOST=$DB_HOST
DB_PORT=$DB_PORT
DB_NAME=$DB_NAME
DB_USER=$DB_USER
DB_PASSWORD=$DB_PASSWORD

# Application Configuration
NODE_ENV=development
NEXT_PUBLIC_APP_NAME="UPS Systems Rescue"
NEXT_PUBLIC_APP_VERSION="1.0.0"
EOF

    print_status "Environment file created: .env.local"
}

# Main execution
main() {
    echo "Starting database setup..."
    echo ""
    
    check_postgres
    check_postgres_service
    
    echo ""
    echo "Database configuration:"
    echo "  Host: $DB_HOST"
    echo "  Port: $DB_PORT"
    echo "  Database: $DB_NAME"
    echo "  User: $DB_USER"
    echo ""
    
    read -p "Continue with setup? (Y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Nn]$ ]]; then
        print_info "Setup cancelled"
        exit 0
    fi
    
    echo ""
    create_user
    create_database
    grant_permissions
    run_schema
    run_sample_data
    verify_setup
    create_env_file
    
    echo ""
    echo -e "${GREEN}=====================================================${NC}"
    echo -e "${GREEN}  Database setup completed successfully!${NC}"
    echo -e "${GREEN}=====================================================${NC}"
    echo ""
    echo "Next steps:"
    echo "1. Update your application to use the database connection"
    echo "2. Test the connection with: psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME"
    echo "3. Review the database documentation in README.md"
    echo ""
    echo "Connection string:"
    echo "postgresql://$DB_USER:$DB_PASSWORD@$DB_HOST:$DB_PORT/$DB_NAME"
    echo ""
}

# Run main function
main "$@"
