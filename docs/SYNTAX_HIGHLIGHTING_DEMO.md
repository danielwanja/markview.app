# Syntax Highlighting Demo

Welcome to MARKVIEW's syntax highlighting demonstration. This document showcases code in multiple programming languages.

---

## JavaScript Example

Here's a simple JavaScript function with modern ES6+ syntax:

```javascript
const fetchUserData = async (userId) => {
  try {
    const response = await fetch(`/api/users/${userId}`);
    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error('Failed to fetch user:', error);
    return { success: false, error: error.message };
  }
};

// Usage example
const user = await fetchUserData(123);
```

---

## Python Example

A Python class demonstrating object-oriented programming:

```python
class DataProcessor:
    def __init__(self, data):
        self.data = data
        self.results = []

    def process(self):
        """Process the data and store results"""
        for item in self.data:
            if item > 0:
                self.results.append(item ** 2)
        return self.results

    def __repr__(self):
        return f"DataProcessor(items={len(self.data)})"

# Create instance and process
processor = DataProcessor([1, 2, -3, 4, 5])
print(processor.process())  # [1, 4, 16, 25]
```

---

## HTML/CSS Example

Modern HTML with semantic markup:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Modern Web App</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <header class="app-header">
        <h1>Welcome to MARKVIEW</h1>
        <nav>
            <a href="#home">Home</a>
            <a href="#docs">Docs</a>
        </nav>
    </header>
</body>
</html>
```

And the CSS to style it:

```css
.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.app-header h1 {
  font-size: 2rem;
  color: white;
  margin: 0;
}

nav a {
  color: white;
  text-decoration: none;
  margin-left: 1.5rem;
  transition: opacity 0.3s ease;
}

nav a:hover {
  opacity: 0.8;
}
```

---

## TypeScript Example

TypeScript with interfaces and generics:

```typescript
interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'guest';
}

class ApiClient<T> {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  async get(endpoint: string): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }

  async post(endpoint: string, data: Partial<T>): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return response.json();
  }
}

// Usage
const userApi = new ApiClient<User>('https://api.example.com');
const user = await userApi.get('/users/1');
```

---

## JSON Example

Configuration file in JSON format:

```json
{
  "name": "markview",
  "version": "1.0.0",
  "description": "Terminal-style markdown viewer with syntax highlighting",
  "main": "index.js",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "highlight.js": "^11.9.0"
  },
  "devDependencies": {
    "vite": "^5.4.2",
    "typescript": "^5.5.3"
  }
}
```

---

## SQL Example

Database queries demonstrating various operations:

```sql
-- Create users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    role VARCHAR(20) DEFAULT 'user'
);

-- Insert sample data
INSERT INTO users (email, name, role)
VALUES
    ('admin@example.com', 'Admin User', 'admin'),
    ('john@example.com', 'John Doe', 'user');

-- Query with JOIN
SELECT u.name, u.email, COUNT(p.id) as post_count
FROM users u
LEFT JOIN posts p ON u.id = p.user_id
WHERE u.role = 'user'
GROUP BY u.id, u.name, u.email
HAVING COUNT(p.id) > 0
ORDER BY post_count DESC;
```

---

## Bash/Shell Example

Useful shell scripting commands:

```bash
#!/bin/bash

# Deploy script for web application
set -e

echo "Starting deployment..."

# Variables
APP_NAME="markview"
BUILD_DIR="./dist"
DEPLOY_DIR="/var/www/html"

# Build the application
echo "Building application..."
npm run build

# Create backup
echo "Creating backup..."
tar -czf backup-$(date +%Y%m%d-%H%M%S).tar.gz $DEPLOY_DIR

# Deploy new version
echo "Deploying to $DEPLOY_DIR..."
rsync -av --delete $BUILD_DIR/ $DEPLOY_DIR/

# Restart services
echo "Restarting services..."
sudo systemctl restart nginx

echo "Deployment complete!"
```

---

## Summary

MARKVIEW supports syntax highlighting for:

- **JavaScript/TypeScript** - Modern web development
- **Python** - Data science and backend
- **HTML/CSS** - Web markup and styling
- **JSON** - Configuration and data
- **SQL** - Database queries
- **Bash** - Shell scripting
- **And many more languages!**

Press `←` or `→` to navigate between pages and `W` to toggle themes.