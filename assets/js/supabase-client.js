if (!window.supabaseClient) {
  const SUPABASE_URL = 'https://gaoiozlgejymfpovpbbz.supabase.co';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdhb2lvemxnZWp5bWZwb3ZwYmJ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2NTEzNDUsImV4cCI6MjA4MjIyNzM0NX0.4cqfRIV30_7CCt-vc06iJVqzsSY1b-rDo2GAm3Plg8M';

  window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );
}
