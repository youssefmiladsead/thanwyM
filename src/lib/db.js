import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  increment,
  runTransaction,
  onSnapshot,
} from 'firebase/firestore'
import { db } from './firebase'

function requireChurchId(churchId) {
  if (!churchId) throw new Error('churchId is required')
}

function churchCollection(collectionName, churchId) {
  requireChurchId(churchId)
  return query(collection(db, collectionName), where('churchId', '==', churchId))
}

// ─── ID GENERATION ────────────────────────────────────────────────────────────

export function generateParticipantId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let id = 'USR'
  for (let i = 0; i < 6; i++) {
    id += chars[Math.floor(Math.random() * chars.length)]
  }
  return id
}

// ─── PARTICIPANTS ──────────────────────────────────────────────────────────────

export async function registerParticipant({ name, phone, churchId }) {
  requireChurchId(churchId)

  // Check if phone already registered for this church
  const q = query(
    collection(db, 'participants'),
    where('churchId', '==', churchId),
    where('phone', '==', phone)
  )
  const existing = await getDocs(q)
  if (!existing.empty) {
    const data = existing.docs[0].data()
    return { id: existing.docs[0].id, ...data, alreadyExists: true }
  }

  // Generate unique participant ID for this church
  let participantCode
  let isUnique = false
  while (!isUnique) {
    participantCode = generateParticipantId()
    const check = await getDocs(
      query(
        collection(db, 'participants'),
        where('churchId', '==', churchId),
        where('participantCode', '==', participantCode)
      )
    )
    if (check.empty) isUnique = true
  }

  const participantData = {
    churchId,
    name,
    phone,
    participantCode,
    teamId: null,
    points: 0,
    createdAt: serverTimestamp(),
  }

  const ref = await addDoc(collection(db, 'participants'), participantData)
  return { id: ref.id, ...participantData, alreadyExists: false }
}

export async function getParticipantByCode(code, churchId) {
  requireChurchId(churchId)
  const q = query(
    collection(db, 'participants'),
    where('churchId', '==', churchId),
    where('participantCode', '==', code)
  )
  const snap = await getDocs(q)
  if (snap.empty) return null
  return { id: snap.docs[0].id, ...snap.docs[0].data() }
}

export async function getParticipantById(id, churchId) {
  const snap = await getDoc(doc(db, 'participants', id))
  if (!snap.exists()) return null
  const data = snap.data()
  if (churchId && data.churchId !== churchId) return null
  return { id: snap.id, ...data }
}

export async function getAllParticipants(churchId) {
  requireChurchId(churchId)
  const snap = await getDocs(
    query(collection(db, 'participants'), where('churchId', '==', churchId), orderBy('points', 'desc'))
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export function subscribeParticipants(callback, churchId) {
  requireChurchId(churchId)
  return onSnapshot(
    query(collection(db, 'participants'), where('churchId', '==', churchId), orderBy('points', 'desc')),
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  )
}

export async function assignTeam(participantId, teamId, churchId) {
  requireChurchId(churchId)

  const participantSnap = await getDoc(doc(db, 'participants', participantId))
  if (!participantSnap.exists() || participantSnap.data().churchId !== churchId) {
    throw new Error('Participant not found')
  }

  if (teamId) {
    const teamSnap = await getDoc(doc(db, 'teams', teamId))
    if (!teamSnap.exists() || teamSnap.data().churchId !== churchId) {
      throw new Error('Team not found')
    }
  }

  await updateDoc(doc(db, 'participants', participantId), { teamId: teamId || null })
}

export async function getTeamById(teamId, churchId) {
  const snap = await getDoc(doc(db, 'teams', teamId))
  if (!snap.exists()) return null
  const data = snap.data()
  if (churchId && data.churchId !== churchId) return null
  return { id: snap.id, ...data }
}

// ─── TEAMS ─────────────────────────────────────────────────────────────────────

export async function createTeam({ name, color, churchId }) {
  requireChurchId(churchId)
  return await addDoc(collection(db, 'teams'), {
    churchId,
    name,
    color,
    points: 0,
    createdAt: serverTimestamp(),
  })
}

export async function getTeams(churchId) {
  requireChurchId(churchId)
  const snap = await getDocs(
    query(collection(db, 'teams'), where('churchId', '==', churchId), orderBy('points', 'desc'))
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export function subscribeTeams(callback, churchId) {
  requireChurchId(churchId)
  return onSnapshot(
    query(collection(db, 'teams'), where('churchId', '==', churchId), orderBy('points', 'desc')),
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  )
}

export async function updateTeam(teamId, data, churchId) {
  requireChurchId(churchId)
  const snap = await getDoc(doc(db, 'teams', teamId))
  if (!snap.exists() || snap.data().churchId !== churchId) throw new Error('Team not found')
  await updateDoc(doc(db, 'teams', teamId), data)
}

export async function deleteTeam(teamId, churchId) {
  requireChurchId(churchId)
  const snap = await getDoc(doc(db, 'teams', teamId))
  if (!snap.exists() || snap.data().churchId !== churchId) throw new Error('Team not found')
  await deleteDoc(doc(db, 'teams', teamId))
}

// ─── ACTIVITIES ────────────────────────────────────────────────────────────────

export async function createActivity({ name, day, points, churchId }) {
  requireChurchId(churchId)
  return await addDoc(collection(db, 'activities'), {
    churchId,
    name,
    day,
    points: Number(points),
    createdAt: serverTimestamp(),
  })
}

export async function getActivities(churchId) {
  requireChurchId(churchId)
  const snap = await getDocs(
    query(collection(db, 'activities'), where('churchId', '==', churchId), orderBy('createdAt', 'desc'))
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export function subscribeActivities(callback, churchId) {
  requireChurchId(churchId)
  return onSnapshot(
    query(collection(db, 'activities'), where('churchId', '==', churchId), orderBy('createdAt', 'desc')),
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  )
}

export async function updateActivity(activityId, data, churchId) {
  requireChurchId(churchId)
  const snap = await getDoc(doc(db, 'activities', activityId))
  if (!snap.exists() || snap.data().churchId !== churchId) throw new Error('Activity not found')
  await updateDoc(doc(db, 'activities', activityId), {
    ...data,
    points: Number(data.points),
  })
}

export async function deleteActivity(activityId, churchId) {
  requireChurchId(churchId)
  const snap = await getDoc(doc(db, 'activities', activityId))
  if (!snap.exists() || snap.data().churchId !== churchId) throw new Error('Activity not found')
  await deleteDoc(doc(db, 'activities', activityId))
}

export async function getActivityById(activityId, churchId) {
  requireChurchId(churchId)
  const snap = await getDoc(doc(db, 'activities', activityId))
  if (!snap.exists()) return null
  const data = snap.data()
  if (data.churchId !== churchId) return null
  return { id: snap.id, ...data }
}

// ─── ATTENDANCE ────────────────────────────────────────────────────────────────

export async function recordAttendance(activityId, participantCode, churchId) {
  requireChurchId(churchId)
  return await runTransaction(db, async (tx) => {
    // Get participant
    const pQuery = query(
      collection(db, 'participants'),
      where('churchId', '==', churchId),
      where('participantCode', '==', participantCode)
    )
    const pSnap = await getDocs(pQuery)
    if (pSnap.empty) throw new Error('Participant not found')

    const participantDoc = pSnap.docs[0]
    const participant = { id: participantDoc.id, ...participantDoc.data() }

    // Get activity
    const activityRef = doc(db, 'activities', activityId)
    const activitySnap = await tx.get(activityRef)
    if (!activitySnap.exists()) throw new Error('Activity not found')
    const activity = activitySnap.data()
    if (activity.churchId !== churchId) throw new Error('Activity not found in this church')

    // Check duplicate attendance
    const attQuery = query(
      collection(db, 'attendance'),
      where('churchId', '==', churchId),
      where('activityId', '==', activityId),
      where('participantId', '==', participant.id)
    )
    const attSnap = await getDocs(attQuery)
    if (!attSnap.empty) {
      return { alreadyAttended: true, participant, activity }
    }

    // Record attendance
    const attRef = doc(collection(db, 'attendance'))
    tx.set(attRef, {
      churchId,
      activityId,
      activityName: activity.name,
      participantId: participant.id,
      participantName: participant.name,
      participantCode,
      points: activity.points,
      teamId: participant.teamId || null,
      timestamp: serverTimestamp(),
    })

    // Add points to participant
    const pRef = doc(db, 'participants', participant.id)
    tx.update(pRef, { points: increment(activity.points) })

    // Add points to team if participant has one
    if (participant.teamId) {
      const teamRef = doc(db, 'teams', participant.teamId)
      tx.update(teamRef, {
        points: increment(activity.points),
      })
    }

    return { alreadyAttended: false, participant, activity }
  })
}

export async function getAttendanceForActivity(activityId, churchId) {
  requireChurchId(churchId)
  const snap = await getDocs(
    query(
      collection(db, 'attendance'),
      where('churchId', '==', churchId),
      where('activityId', '==', activityId),
      orderBy('timestamp', 'desc')
    )
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function getAttendanceForParticipant(participantId, churchId) {
  requireChurchId(churchId)
  const snap = await getDocs(
    query(
      collection(db, 'attendance'),
      where('churchId', '==', churchId),
      where('participantId', '==', participantId),
      orderBy('timestamp', 'desc')
    )
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

// ─── CHALLENGES ────────────────────────────────────────────────────────────────

export async function createChallenge({ name, teamId, points, churchId }) {
  requireChurchId(churchId)
  return await runTransaction(db, async (tx) => {
    const pts = Number(points)

    // Get team
    const teamRef = doc(db, 'teams', teamId)
    const teamSnap = await tx.get(teamRef)
    if (!teamSnap.exists() || teamSnap.data().churchId !== churchId) throw new Error('Team not found')
    const team = teamSnap.data()

    // Add challenge record
    const challRef = doc(collection(db, 'challenges'))
    tx.set(challRef, {
      churchId,
      name,
      teamId,
      teamName: team.name,
      points: pts,
      createdAt: serverTimestamp(),
    })

    // Add points to team
    tx.update(teamRef, { points: increment(pts) })

    // Get all team members and add points to each
    const membersSnap = await getDocs(
      query(collection(db, 'participants'), where('churchId', '==', churchId), where('teamId', '==', teamId))
    )
    membersSnap.docs.forEach((memberDoc) => {
      tx.update(memberDoc.ref, { points: increment(pts) })
    })

    return challRef
  })
}

export async function getChallenges(churchId) {
  requireChurchId(churchId)
  const snap = await getDocs(
    query(collection(db, 'challenges'), where('churchId', '==', churchId), orderBy('createdAt', 'desc'))
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export function subscribeChallenges(callback, churchId) {
  requireChurchId(churchId)
  return onSnapshot(
    query(collection(db, 'challenges'), where('churchId', '==', churchId), orderBy('createdAt', 'desc')),
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  )
}

export async function deleteChallenge(challengeId, churchId) {
  requireChurchId(churchId)
  const snap = await getDoc(doc(db, 'challenges', challengeId))
  if (!snap.exists() || snap.data().churchId !== churchId) throw new Error('Challenge not found')
  await deleteDoc(doc(db, 'challenges', challengeId))
}

// ─── CHURCHES ────────────────────────────────────────────────────────────────

export async function getChurchByChurchId(churchId) {
  const normalizedId = churchId.trim().toUpperCase()
  const q = query(collection(db, 'churches'), where('churchId', '==', normalizedId))
  const snap = await getDocs(q)
  if (snap.empty) return null
  return { id: snap.docs[0].id, ...snap.docs[0].data() }
}

export async function createChurch({ name, churchId }) {
  const normalizedId = churchId.trim().toUpperCase()
  const existing = await getChurchByChurchId(normalizedId)
  if (existing) throw new Error('Church ID already exists')
  const ref = await addDoc(collection(db, 'churches'), {
    churchId: normalizedId,
    name,
    createdAt: serverTimestamp(),
  })
  return { id: ref.id, churchId: normalizedId, name }
}
