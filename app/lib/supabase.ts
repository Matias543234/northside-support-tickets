import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(

    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ""
    
);


export type  Ticket = {
    id: number;
    created_at: string;
    title: string;
    description: string;
    status: string;
    staff_name: string;


};