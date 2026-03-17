# Admin Dashboard Setup & Features

## Features

### Authentication
- **Secure Login**: Email and password-based authentication
- **Session Management**: Persistent sessions using JWT tokens stored in cookies
- **Auto Logout**: Automatic logout on 401 responses
- **Protected Routes**: Automatic redirection to login for unauthenticated users

### Dashboard
- **Real-time Stats**: Total chats, agents, messages, and average duration
- **Leads Management**: View, search, and filter leads by status
- **Chat Monitoring**: View all chats with detailed transcript viewing
- **Infinite Scroll**: Load more data with cursor-based pagination
- **Responsive Design**: Works seamlessly on desktop and mobile

### Components
1. **Header** - User info and logout button
2. **Stats** - Four key metrics displayed as cards
3. **LeadsTable** - Searchable and filterable leads with status badges
4. **ChatsTable** - Chat list with transcript viewer

## Installation

```bash
cd admin-bot
npm install
```

## Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=https://mnm-bot.digiiq.ai
```

## Running the App

### Development
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Production
```bash
npm run build
npm start
```

## Login Credentials

The default admin account:
- **Email**: `admin-xxxxxx@mahindra.local` (randomly generated)
- **Password**: `admin`

## API Endpoints Used

- `POST /identity/login` - Login with email and password
- `GET /dashboard/stats` - Get overall statistics
- `GET /dashboard/leads` - Get all leads with pagination
- `GET /dashboard/chats` - Get all chats with pagination
- `GET /dashboard/chats/:chatId/transcript` - Get chat transcript

## File Structure

```
app/
├── layout.js              # Root layout
├── page.js                # Home/redirect page
├── login/
│   └── page.js            # Login page
└── dashboard/
    └── page.js            # Dashboard page

components/
├── Header.js              # Header with logout
├── Stats.js               # Statistics cards
├── LeadsTable.js          # Leads table with search
└── ChatsTable.js          # Chats table with transcript viewer

lib/
├── api.js                 # Axios API client with interceptors
├── auth.js                # Authentication utilities
├── schemas.js             # Zod validation schemas
└── useAuth.js             # Auth hook for route protection
```

## Authentication Flow

1. User enters email and password on login page
2. Request sent to `/identity/login` endpoint
3. Token and user data received and stored in:
   - Token: Secure HTTP-only cookie
   - User: localStorage
4. Subsequent requests automatically include token in `Authorization` header
5. 401 responses trigger automatic logout and redirect to login

## Session Management

- **Token Storage**: Secure cookies (30-day expiration)
- **User Storage**: localStorage for user metadata
- **Auto Refresh**: Tokens automatically included in all API requests
- **Auto Logout**: Unauthorized requests trigger logout

## Pagination

All list endpoints use cursor-based pagination:
- Load initial page (default 20 items)
- Click "Load More" to fetch next page using cursor
- More efficient than offset-based pagination
- Smooth infinite scroll experience

## Error Handling

- Validation errors displayed inline
- API errors shown in banner at top of form
- Network errors gracefully handled
- 401 errors trigger automatic logout

## Styling

- **Framework**: Tailwind CSS v4
- **Colors**: Blue primary, green/purple accents
- **Responsive**: Mobile-first design
- **Components**: Pre-built utility classes

## Customization

### Change API URL
Update `NEXT_PUBLIC_API_URL` in `.env.local`

### Change Colors
Modify color classes in components (e.g., `bg-blue-600` → `bg-indigo-600`)

### Add New Tables
Create new component following LeadsTable or ChatsTable pattern
