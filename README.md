# NorthSide Support Tickets

## Project Overview

NorthSide Support Tickets is a web application developed for Northside Training Centre to help staff manage IT support requests.

The application allows staff to create, view, edit, delete and search support tickets. Staff can also update ticket statuses to Open, In Progress or Resolved, filter tickets by status and identify them using different coloured badges.

The application also includes Light/Dark Mode, notifications and loading indicators to improve the user experience and prevent duplicate submissions.

The application uses Next.js, Mantine and Supabase.

## Prerequisites

Before running the application, make sure you have the following installed:

- Node.js
- npm (included with Node.js)
- Git
- A code editor, such as Visual Studio Code
- A Supabase account and project

## Installation

1. Clone the GitHub repository:

   ```bash
   git clone https://github.com/Matias543234/northside-support-tickets
   ```

2. Open the project folder:

   ```bash
   cd northside-support-tickets
   ```

3. Install the required dependencies:

   ```bash
   npm install
   ```

This installs the dependencies listed in the project's `package.json` file, including Next.js, Mantine and Supabase.

## Environment Variables

The application uses environment variables to connect to the Supabase database.

1. Create a `.env.local` file in the root directory of the project.

2. Add the following variables:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

3. Replace the example values with your actual Supabase project URL and anon key.

These values can be found in your Supabase project's API settings.

Do not upload your `.env.local` file or sensitive credentials to GitHub. Never expose your Supabase service role key in browser-side code.

## Database Setup

The application uses Supabase as its hosted database service.

To set up the database:

1. Create a Supabase account at https://supabase.com.
2. Create a new Supabase project.
3. Open the Table Editor.
4. Create a table named `tickets`.
5. Add the following columns:

| Column | Data Type | Configuration |
|---|---|---|
| id | int8 | Primary key |
| created_at | timestamp with time zone | Default: current timestamp |
| title | varchar | Required |
| description | text | Required |
| status | text | Default: `open` |
| staff_name | varchar | Required |

6. Configure the required fields as NOT NULL.
7. Apply the following SQL constraint to restrict the allowed status values:

   ```sql
   ALTER TABLE public.tickets
   ADD CONSTRAINT tickets_status_check
   CHECK (status IN ('open', 'in progress', 'resolved'));
   ```

8. Copy the Supabase project URL and anon key into the `.env.local` file.

The application connects to Supabase through the client configuration in `app/lib/supabase.ts`.

## Running Locally

After installing the dependencies and configuring the environment variables, start the development server:

```bash
npm run dev
```

Open the following address in your browser:

http://localhost:3000

The application will load and display the existing support tickets.

Changes made to the source code will automatically update the development application.

## Building the Application

To create a production build, run:

```bash
npm run build
```

To start the application using the production build, run:

```bash
npm run start
```

The application will be available at:

http://localhost:3000

## Troubleshooting

**1. Application cannot connect to Supabase**

- Check that the Supabase project URL and anon key are correct in `.env.local`.
- Make sure the Supabase project is active.
- Restart the development server after changing environment variables.

**2. Dependencies are missing**

Run the following command to install the required dependencies:

```bash
npm install
```

**3. Port 3000 is already in use**

Stop the other application using the port or run Next.js on another available port.

**4. Tickets are not displaying**

- Check that the `tickets` table exists in Supabase.
- Check that the database column names match the application.
- Check the browser console for errors.
- Check the Supabase database permissions and configuration.

**5. Production build fails**

Run `npm run build` and check the terminal output for errors. Resolve the reported issues and try building again.