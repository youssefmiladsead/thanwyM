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

export async function registerParticipant({ name, phone }) {
  // Check if phone already registered
  const q = query(collection(db, 'participants'), where('phone', '==', phone))
  const existing = await getDocs(q)
  if (!existing.empty) {
    const data = existing.docs[0].data()
    return { id: existing.docs[0].id, ...data, alreadyExists: true }
  }

  // Generate unique participant ID
  let participantCode
  let isUnique = false
  while (!isUnique) {
    participantCode = generateParticipantId()
    const check = await getDocs(
      query(collection(db, 'participants'), where('participantCode', '==', participantCode))
    )
    if (check.empty) isUnique = true
  }

  const participantData = {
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

export async function getParticipantByCode(code) {
  const q = query(collection(db, 'participants'), where('participantCode', '==', code))
  const snap = await getDocs(q)
  if (snap.empty) return null
  return { id: snap.docs[0].id, ...snap.docs[0].data() }
}

export async function getParticipantById(id) {
  const snap = await getDoc(doc(db, 'participants', id))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() }
}

export async function getAllParticipants() {
  const snap = await getDocs(
    query(collection(db, 'participants'), orderBy('points', 'desc'))
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export function subscribeParticipants(callback) {
  return onSnapshot(
    query(collection(db, 'participants'), orderBy('points', 'desc')),
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  )
}

export async function assignTeam(participantId, teamId) {
  await updateDoc(doc(db, 'participants', participantId), { teamId })
}

// ─── TEAMS ─────────────────────────────────────────────────────────────────────

export async function createTeam({ name, color }) {
  return await addDoc(collection(db, 'teams'), {
    name,
    color,
    points: 0,
    createdAt: serverTimestamp(),
  })
}

export async function getTeams() {
  const snap = await getDocs(
    query(collection(db, 'teams'), orderBy('points', 'desc'))
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export function subscribeTeams(callback) {
  return onSnapshot(
    query(collection(db, 'teams'), orderBy('points', 'desc')),
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  )
}

export async function updateTeam(teamId, data) {
  await updateDoc(doc(db, 'teams', teamId), data)
}

export async function deleteTeam(teamId) {
  await deleteDoc(doc(db, 'teams', teamId))
}

export async function getTeamById(teamId) {
  const snap = await getDoc(doc(db, 'teams', teamId))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() }
}

// ─── ACTIVITIES ────────────────────────────────────────────────────────────────

export async function createActivity({ name, day, points }) {
  return await addDoc(collection(db, 'activities'), {
    name,
    day,
    points: Number(points),
    createdAt: serverTimestamp(),
  })
}

export async function getActivities() {
  const snap = await getDocs(
    query(collection(db, 'activities'), orderBy('createdAt', 'desc'))
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export function subscribeActivities(callback) {
  return onSnapshot(
    query(collection(db, 'activities'), orderBy('createdAt', 'desc')),
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  )
}

export async function updateActivity(activityId, data) {
  await updateDoc(doc(db, 'activities', activityId), {
    ...data,
    points: Number(data.points),
  })
}

export async function deleteActivity(activityId) {
  await deleteDoc(doc(db, 'activities', activityId))
}

// ─── ATTENDANCE ────────────────────────────────────────────────────────────────

export async function recordAttendance(activityId, participantCode) {
  return await runTransaction(db, async (tx) => {
    // Get participant
    const pQuery = query(
      collection(db, 'participants'),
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

    // Check duplicate attendance
    const attQuery = query(
      collection(db, 'attendance'),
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
  console.log(
    'ADDING POINTS TO TEAM:',
    participant.teamId,
    activity.points
  )

  const teamRef = doc(db, 'teams', participant.teamId)

  tx.update(teamRef, {
    points: increment(activity.points)
  })
} else {
  console.log('NO TEAM ASSIGNED TO PARTICIPANT')
}

    return { alreadyAttended: false, participant, activity }
  })
}

export async function getAttendanceForActivity(activityId) {
  const snap = await getDocs(
    query(
      collection(db, 'attendance'),
      where('activityId', '==', activityId),
      orderBy('timestamp', 'desc')
    )
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function getAttendanceForParticipant(participantId) {
  const snap = await getDocs(
    query(
      collection(db, 'attendance'),
      where('participantId', '==', participantId),
      orderBy('timestamp', 'desc')
    )
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

// ─── CHALLENGES ────────────────────────────────────────────────────────────────

export async function createChallenge({ name, teamId, points }) {
  return await runTransaction(db, async (tx) => {
    const pts = Number(points)

    // Get team
    const teamRef = doc(db, 'teams', teamId)
    const teamSnap = await tx.get(teamRef)
    if (!teamSnap.exists()) throw new Error('Team not found')
    const team = teamSnap.data()

    // Add challenge record
    const challRef = doc(collection(db, 'challenges'))
    tx.set(challRef, {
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
      query(collection(db, 'participants'), where('teamId', '==', teamId))
    )
    membersSnap.docs.forEach((memberDoc) => {
      tx.update(memberDoc.ref, { points: increment(pts) })
    })

    return challRef
  })
}

export async function getChallenges() {
  const snap = await getDocs(
    query(collection(db, 'challenges'), orderBy('createdAt', 'desc'))
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export function subscribeChallenges(callback) {
  return onSnapshot(
    query(collection(db, 'challenges'), orderBy('createdAt', 'desc')),
    (snap) => callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  )
}

export async function deleteChallenge(challengeId) {
  await deleteDoc(doc(db, 'challenges', challengeId))
}
