import { supabase } from './supabase';

export interface Memory {
  id?: string;
  title: string;
  description: string;
  image_url: string;
  created_at?: string;
}

/**
 * Inserts a new memory record into the Supabase database
 * @param memory - The memory object to insert
 * @returns The inserted memory record
 */
export async function createMemory(memory: Memory): Promise<Memory> {
  try {
    const { data, error } = await supabase
      .from('memories')
      .insert([memory])
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create memory: ${error.message}`);
    }

    if (!data) {
      throw new Error('No data returned from insert operation');
    }

    return data;
  } catch (error) {
    console.error('Error creating memory:', error);
    throw error;
  }
}

/**
 * Fetches a memory record by ID from the Supabase database
 * @param id - The memory ID
 * @returns The memory record or null if not found
 */
export async function getMemoryById(id: string): Promise<Memory | null> {
  try {
    const { data, error } = await supabase
      .from('memories')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows returned
        return null;
      }
      throw new Error(`Failed to fetch memory: ${error.message}`);
    }

    return data;
  } catch (error) {
    console.error('Error fetching memory:', error);
    throw error;
  }
}

