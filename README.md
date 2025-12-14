# [Task Manager - AI-Powered Task Management Application](https://edt-ech.vercel.app/)

A modern, full-stack task management application built with Next.js 16, featuring AI-powered task suggestions, secure authentication, and a beautiful, responsive UI.

## 🚀 Features

### Core Features
- **Full CRUD Operations**: Create, Read, Update, and Delete tasks with robust validation
- **User Authentication**: Secure JWT-based authentication with password hashing
- **Task Management**: 
  - Multiple statuses (To Do, In Progress, Completed, Cancelled)
  - Priority levels (Low, Medium, High, Urgent)
  - Categories and tags
  - Due dates with overdue indicators
- **Advanced Filtering**: Filter tasks by status, priority, and category
- **Search Functionality**: Real-time search across task titles and descriptions
- **Responsive Design**: Beautiful, modern UI that works on all devices

### AI-Powered Features
- **Smart Task Suggestions**: AI analyzes task descriptions and suggests:
  - Optimized task titles
  - Relevant categories
  - Appropriate priority levels
  - Helpful tags

### Security Features
- Password hashing with bcrypt
- JWT token-based authentication
- HTTP-only cookies for secure token storage
- Input validation and sanitization with Zod
- Protected API routes with session verification

## 🛠️ Technology Stack

### Frontend & Backend
- **Next.js 16** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality React components
- **Radix UI** - Accessible component primitives

### Database
- **MongoDB** - NoSQL database
- **Prisma** - Modern ORM for database management

### Authentication & Security
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **Zod** - Schema validation

### AI Integration
- **OpenAI API** - GPT-3.5 for intelligent task suggestions

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- Node.js 18+ and npm/yarn
- MongoDB database (local or cloud)
- OpenAI API key (optional, for AI features)

## 🔧 Installation & Setup

### 1. Clone the Repository

```bash
cd Frontend
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Set Up Environment Variables

Create a `.env` file in the `Frontend` directory:

```env
# Database
MONGO_URL="mongodb://user:password@localhost:27017/taskmanager"

# JWT Secret (generate a strong random string)
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# OpenAI API Key (Optional - for AI features)
OPENAI_API_KEY="your-openai-api-key-here"
```

**Important**: 
- Replace `user`, `password`, and `localhost:27017` with your MongoDB credentials
- For MongoDB Atlas (cloud): Use connection string like `mongodb+srv://user:password@cluster.mongodb.net/taskmanager`
- Generate a strong random string for `JWT_SECRET` (you can use `openssl rand -base64 32`)
- Get your OpenAI API key from [OpenAI Platform](https://platform.openai.com/)

### 4. Set Up the Database

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database (MongoDB creates collections automatically)
npx prisma db push

# (Optional) Open Prisma Studio to view your database
npx prisma studio
```

**Note**: MongoDB doesn't use migrations like SQL databases. Use `prisma db push` to sync your schema, or collections will be created automatically when you first insert data.

### 5. Run the Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
Frontend/
├── app/
│   ├── api/              # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── tasks/       # Task CRUD endpoints
│   │   └── ai/          # AI suggestion endpoint
│   ├── dashboard/       # Dashboard page
│   ├── login/          # Login page
│   ├── register/       # Registration page
│   ├── layout.tsx      # Root layout
│   ├── page.tsx        # Home page (redirects)
│   └── globals.css     # Global styles
├── components/
│   ├── ui/             # Reusable UI components
│   ├── dashboard-client.tsx
│   ├── task-dialog.tsx
│   ├── task-list.tsx
│   └── task-filters.tsx
├── lib/
│   ├── auth.ts        # Authentication utilities
│   ├── db.ts          # Prisma client
│   ├── utils.ts       # Utility functions
│   └── validations.ts # Zod schemas
├── prisma/
│   └── schema.prisma  # Database schema
└── public/            # Static assets
```

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Tasks
- `GET /api/tasks` - Get all tasks (with filters)
- `POST /api/tasks` - Create a new task
- `GET /api/tasks/[id]` - Get a single task
- `PUT /api/tasks/[id]` - Update a task
- `DELETE /api/tasks/[id]` - Delete a task

### AI
- `POST /api/ai/suggest` - Get AI-powered task suggestions

## 🚢 Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Import your repository to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Set up MongoDB database (use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) - free tier available)
5. Deploy!

### Environment Variables for Production

Make sure to set all environment variables in your hosting platform:
- `MONGO_URL`
- `JWT_SECRET`
- `OPENAI_API_KEY` (optional)

### Database Setup in Production

For MongoDB, Prisma will create collections automatically when you first use them. Just ensure:
1. Your `MONGO_URL` is correctly set
2. Run `npx prisma generate` to generate the Prisma Client
3. The database user has proper permissions

## 🧪 Testing

Run type checking:
```bash
npm run type-check
```

Run linting:
```bash
npm run lint
```

## 🔒 Security Considerations

1. **Password Security**: Passwords are hashed using bcrypt with salt rounds
2. **JWT Tokens**: Stored in HTTP-only cookies to prevent XSS attacks
3. **Input Validation**: All inputs are validated using Zod schemas
4. **SQL Injection**: Prisma ORM prevents SQL injection attacks
5. **CORS**: Configured for same-origin requests
6. **Rate Limiting**: Consider adding rate limiting in production
7. **HTTPS**: Always use HTTPS in production

## 🎨 UI/UX Features

- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Dark Mode Ready**: CSS variables set up for easy theme switching
- **Accessibility**: Built with Radix UI for accessibility compliance
- **Toast Notifications**: User-friendly feedback for all actions
- **Loading States**: Clear loading indicators during async operations
- **Error Handling**: Graceful error messages and fallbacks

## 🤖 AI Features

The AI suggestion feature uses OpenAI's GPT-3.5 to:
- Analyze task descriptions
- Suggest optimized titles
- Recommend categories based on existing tasks
- Determine appropriate priority levels
- Generate relevant tags

**Note**: AI features are optional. The app works perfectly without an OpenAI API key, but AI suggestions won't be available.

## 📝 Database Schema

### User Model
- id (String, Primary Key)
- email (String, Unique)
- name (String)
- password (String, Hashed)
- createdAt, updatedAt (DateTime)

### Task Model
- id (String, Primary Key)
- title (String)
- description (String, Optional)
- status (Enum: TODO, IN_PROGRESS, COMPLETED, CANCELLED)
- priority (Enum: LOW, MEDIUM, HIGH, URGENT)
- dueDate (DateTime, Optional)
- category (String, Optional)
- tags (String[])
- userId (String, Foreign Key)
- aiSuggested (Boolean)
- createdAt, updatedAt (DateTime)

## 🐛 Troubleshooting

### Database Connection Issues
- Verify your `MONGO_URL` is correct
- Ensure MongoDB is running (or MongoDB Atlas connection is valid)
- Check database credentials

### Authentication Issues
- Clear browser cookies
- Verify `JWT_SECRET` is set
- Check token expiration settings

### AI Features Not Working
- Verify `OPENAI_API_KEY` is set correctly
- Check API key has sufficient credits
- Review API rate limits

## 📄 License

This project is created for assignment purposes.

## 👨‍💻 Development

### Code Quality
- TypeScript for type safety
- ESLint for code linting
- Prettier (recommended) for code formatting
- Component-based architecture
- Reusable UI components

### Best Practices
- Server-side rendering where appropriate
- Client-side interactivity for dynamic features
- Proper error boundaries
- Optimistic UI updates
- Code splitting and optimization

## 🎯 Future Enhancements

Potential features to add:
- Task collaboration and sharing
- Recurring tasks
- Task templates
- Calendar view
- Drag-and-drop task organization
- Email notifications
- Task analytics and insights
- Mobile app (React Native)

---

Built with ❤️ using Next.js 16, TypeScript, and modern web technologies.

