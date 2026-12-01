import { storage } from './storage';
import { supabase, isSupabaseConfigured } from './supabaseClient';
import { RecurringSlot, ScheduleException, Subject } from '../types/timetable';

export interface OutboxAction {
  id: string;
  table: string;
  operation: 'upsert' | 'delete';
  payload: any;
  timestamp: string;
}

export interface BackupPayload {
  version: string;
  exportedAt: string;
  subjects: Subject[];
  recurringSlots: RecurringSlot[];
  exceptions: ScheduleException[];
}

class SyncService {
  private outboxKey = 'timewise_sync_outbox';
  private analyticsKey = 'timewise_internal_analytics';

  async enqueueChange(table: string, operation: 'upsert' | 'delete', payload: any) {
    try {
      const raw = await storage.getItem(this.outboxKey);
      const queue: OutboxAction[] = raw ? JSON.parse(raw) : [];
      queue.push({
        id: `sync-${Date.now()}`,
        table,
        operation,
        payload,
        timestamp: new Date().toISOString(),
      });
      await storage.setItem(this.outboxKey, JSON.stringify(queue));
    } catch (e) {
      console.warn('Outbox enqueue failed:', e);
    }
  }

  async flushOutbox(): Promise<{ synced: number; pending: number; mode: 'cloud' | 'local' }> {
    const raw = await storage.getItem(this.outboxKey);
    const queue: OutboxAction[] = raw ? JSON.parse(raw) : [];

    if (!isSupabaseConfigured || !supabase) {
      return { synced: 0, pending: queue.length, mode: 'local' };
    }

    let syncedCount = 0;
    const remaining: OutboxAction[] = [];

    for (const action of queue) {
      try {
        if (action.operation === 'upsert') {
          const { error } = await supabase.from(action.table).upsert(action.payload);
          if (error) throw error;
        } else {
          const { error } = await supabase.from(action.table).delete().eq('id', action.payload.id);
          if (error) throw error;
        }
        syncedCount++;
      } catch {
        remaining.push(action);
      }
    }

    await storage.setItem(this.outboxKey, JSON.stringify(remaining));
    return { synced: syncedCount, pending: remaining.length, mode: 'cloud' };
  }

  createBackupJson(
    subjects: Subject[],
    recurringSlots: RecurringSlot[],
    exceptions: ScheduleException[]
  ): string {
    const payload: BackupPayload = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      subjects,
      recurringSlots,
      exceptions,
    };
    return JSON.stringify(payload, null, 2);
  }

  parseBackupJson(jsonStr: string): { success: boolean; data?: BackupPayload; error?: string } {
    try {
      const parsed = JSON.parse(jsonStr) as BackupPayload;
      if (!Array.isArray(parsed.subjects) || !Array.isArray(parsed.recurringSlots)) {
        return { success: false, error: 'Missing subjects or recurringSlots arrays.' };
      }
      return { success: true, data: parsed };
    } catch {
      return { success: false, error: 'Invalid JSON backup payload.' };
    }
  }

  async trackEvent(eventName: string, meta?: Record<string, any>) {
    try {
      const raw = await storage.getItem(this.analyticsKey);
      const events: any[] = raw ? JSON.parse(raw) : [];
      events.unshift({
        event: eventName,
        meta,
        ts: new Date().toISOString(),
      });
      await storage.setItem(this.analyticsKey, JSON.stringify(events.slice(0, 50)));
    } catch {
      // Ignore analytics errors
    }
  }
}

export const syncService = new SyncService();
