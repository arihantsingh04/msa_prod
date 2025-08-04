const SUPABASE_URL = 'https://gvjihksvhujfndbfkcur.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd2amloa3N2aHVqZm5kYmZrY3VyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM3OTE1MjYsImV4cCI6MjA2OTM2NzUyNn0.Uxveg_LqfRuIHO71kAFgA6AQraAmixOm3wUjP4pHdSA';

// Corrected initialization:
// Use the global 'supabase' object from the library to call createClient.
const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY);

// For consistency in other files, you might want to rename supabaseClient back to supabase
// or update the other files to use supabaseClient. For simplicity, let's export it as supabase.
window.supabase = supabaseClient;
