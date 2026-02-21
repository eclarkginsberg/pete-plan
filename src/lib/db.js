import { supabase } from './supabase'

// ═══════════════════════════════════════
// SESSION LOGS
// ═══════════════════════════════════════

export async function loadLogs() {
  const { data, error } = await supabase
    .from('session_logs')
    .select('*')
  if (error) {
    console.error('Failed to load logs:', error)
    return {}
  }
  // Convert array to object keyed by session_id
  const logs = {}
  data.forEach(row => {
    logs[row.session_id] = {
      sessionId: row.session_id,
      date: row.date,
      pace: row.pace,
      time: row.time,
      spm: row.spm,
      notes: row.notes,
      completedAt: row.completed_at,
    }
  })
  return logs
}

export async function saveLog(log) {
  const { error } = await supabase
    .from('session_logs')
    .upsert({
      session_id: log.sessionId,
      date: log.date || null,
      pace: log.pace || null,
      time: log.time || null,
      spm: log.spm || null,
      notes: log.notes || null,
      completed_at: log.completedAt,
    }, { onConflict: 'session_id' })
  if (error) console.error('Failed to save log:', error)
}

export async function clearAllLogs() {
  const { error } = await supabase
    .from('session_logs')
    .delete()
    .neq('session_id', '') // delete all rows
  if (error) console.error('Failed to clear logs:', error)
}

// ═══════════════════════════════════════
// SETTINGS
// ═══════════════════════════════════════

export async function loadSettings() {
  const { data, error } = await supabase
    .from('settings')
    .select('*')
    .eq('id', 'default')
    .single()
  if (error || !data) {
    return { baselinePace: '', stravaConnected: false }
  }
  return {
    baselinePace: data.baseline_pace || '',
    stravaConnected: data.strava_connected || false,
    stravaAccessToken: data.strava_access_token || null,
    stravaRefreshToken: data.strava_refresh_token || null,
  }
}

export async function saveSettings(settings) {
  const { error } = await supabase
    .from('settings')
    .upsert({
      id: 'default',
      baseline_pace: settings.baselinePace || null,
      strava_connected: settings.stravaConnected || false,
      strava_access_token: settings.stravaAccessToken || null,
      strava_refresh_token: settings.stravaRefreshToken || null,
    }, { onConflict: 'id' })
  if (error) console.error('Failed to save settings:', error)
}
