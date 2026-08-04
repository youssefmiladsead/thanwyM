import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Html5Qrcode } from 'html5-qrcode'
import AdminNav from '../../components/admin/AdminNav'
import Spinner from '../../components/shared/Spinner'
import { useChurch } from '../../context/ChurchContext'
import { recordAttendance, getAttendanceForActivity } from '../../lib/db'
import { db } from '../../lib/firebase'
import { doc, getDoc } from 'firebase/firestore'

function ScanResult({ result, onDismiss }) {
  if (!result) return null
  const isAlready = result.alreadyAttended
  const isError = result.error

  return (
    <div className={`rounded-2xl p-4 border mb-4 flex items-start gap-3 animate-slide-up ${
      isError
        ? 'bg-red-500/10 border-red-500/30'
        : isAlready
        ? 'bg-amber-500/10 border-amber-500/30'
        : 'bg-emerald-500/10 border-emerald-500/30'
    }`}>
      <span className="text-2xl mt-0.5">
        {isError ? '❌' : isAlready ? '⚠️' : '✅'}
      </span>
      <div className="flex-1">
        {isError ? (
          <p className="font-semibold text-red-400">{result.error}</p>
        ) : isAlready ? (
          <>
            <p className="font-semibold text-amber-400">Already Attended</p>
            <p className="text-sm text-slate-400">{result.participant?.name} already has attendance for this activity.</p>
          </>
        ) : (
          <>
            <p className="font-semibold text-emerald-400">Attendance Recorded!</p>
            <p className="text-sm text-slate-200 font-medium">{result.participant?.name}</p>
            <p className="text-sm text-emerald-400">+{result.activity?.points} points added</p>
          </>
        )}
      </div>
      <button onClick={onDismiss} className="text-slate-500 hover:text-slate-300 text-lg">✕</button>
    </div>
  )
}

export default function AdminScanner() {
  const { activityId } = useParams()
  const navigate = useNavigate()
  const [activity, setActivity] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [scanResult, setScanResult] = useState(null)
  const [recentAttendance, setRecentAttendance] = useState([])
  const [processing, setProcessing] = useState(false)
  const scannerRef = useRef(null)
  const html5QrRef = useRef(null)
  const lastScanRef = useRef('')

  const { church } = useChurch()

  useEffect(() => {
    if (!church?.churchId) return
    async function load() {
      const snap = await getDoc(doc(db, 'activities', activityId))
      if (!snap.exists()) { navigate('/admin/activities'); return }
      const activityData = snap.data()
      if (activityData.churchId !== church.churchId) {
        navigate('/admin/activities');
        return
      }
      setActivity({ id: snap.id, ...activityData })

      const att = await getAttendanceForActivity(activityId, church.churchId)
      setRecentAttendance(att.slice(0, 10))
    }
    load()
  }, [activityId, navigate, church])

useEffect(() => {
  if (!scanning || !church?.churchId) return

  let isMounted = true

  async function initScanner() {
    try {
      await new Promise(resolve => setTimeout(resolve, 200))

      const element = document.getElementById('qr-reader')

      if (!element) {
        throw new Error('qr-reader element not found')
      }

      const qr = new Html5Qrcode('qr-reader')
      html5QrRef.current = qr

      await qr.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 }
        },
        async (decodedText) => {
          console.log('QR DETECTED:', decodedText)
          if (!isMounted) return

          if (decodedText === lastScanRef.current) return
          if (processing) return

          lastScanRef.current = decodedText

          setTimeout(() => {
            lastScanRef.current = ''
          }, 3000)

          setProcessing(true)

          try {
            const result = await recordAttendance(
              activityId,
              decodedText.trim(),
              church.churchId
            )

            setScanResult(result)

            if (!result.alreadyAttended) {
              const att = await getAttendanceForActivity(activityId, church.churchId)
              setRecentAttendance(att.slice(0, 10))
            }
          } catch (err) {
            setScanResult({
              error: err.message || 'Scan failed'
            })
          } finally {
            setProcessing(false)
          }
        }
      )
    } catch (err) {
      console.error(err)

      setScanResult({
        error: err.message
      })

      setScanning(false)
    }
  }

  initScanner()

  return () => {
    isMounted = false
  }
}, [scanning, activityId])


 function startScanner() {
  setScanResult(null)
  setScanning(true)
}

  async function stopScanner() {
    if (html5QrRef.current) {
      try {
        await html5QrRef.current.stop()
        html5QrRef.current = null
      } catch {}
    }
    setScanning(false)
  }

  useEffect(() => {
    return () => {
      if (html5QrRef.current) {
        html5QrRef.current.stop().catch(() => {})
      }
    }
  }, [])

  if (!activity) return (
    <div className="flex items-center justify-center min-h-screen bg-slate-900">
      <Spinner size="lg" />
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-900">
      <AdminNav />
      <div className="admin-page">
        {/* Activity info */}
        <button onClick={() => navigate('/admin/activities')} className="text-slate-400 hover:text-slate-200 text-sm mb-4 flex items-center gap-1">
          ← Back to Activities
        </button>

        <div className="card mb-4">
          <p className="text-xs text-slate-400 uppercase tracking-widest mb-1">Scanning for</p>
          <h1 className="text-xl font-display font-bold text-slate-100">{activity.name}</h1>
          <p className="text-sky-400 font-semibold mt-1">{activity.points} points per scan</p>
          <p className="text-slate-500 text-sm">{activity.day}</p>
        </div>

        {/* Scan result */}
        {scanResult && <ScanResult result={scanResult} onDismiss={() => setScanResult(null)} />}

        {/* Scanner */}
        <div className="card mb-4">
          {scanning ? (
            <>
              <div className="relative mb-3">
                <div id="qr-reader" ref={scannerRef} className="w-full" />
                {processing && (
                  <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center rounded-2xl">
                    <div className="flex flex-col items-center gap-3">
                      <Spinner size="lg" />
                      <p className="text-slate-300 text-sm">Processing...</p>
                    </div>
                  </div>
                )}
              </div>
              <button onClick={stopScanner} className="btn-danger w-full">
                ⏹ Stop Scanner
              </button>
            </>
          ) : (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">📷</div>
              <p className="text-slate-300 font-semibold mb-2">Ready to Scan</p>
              <p className="text-slate-500 text-sm mb-6">Point the camera at a participant's QR code to record attendance.</p>
              <button onClick={startScanner} className="btn-primary w-full">
                Start Attendance Scanner
              </button>
            </div>
          )}
        </div>

        {/* Recent scans */}
        {recentAttendance.length > 0 && (
          <div className="card">
            <h3 className="section-title">Recent Scans ({recentAttendance.length})</h3>
            <div className="space-y-2">
              {recentAttendance.map((att) => (
                <div key={att.id} className="flex items-center justify-between bg-slate-700/40 rounded-xl px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-200">{att.participantName}</p>
                    <p className="text-xs text-slate-500 font-mono">{att.participantCode}</p>
                  </div>
                  <span className="text-emerald-400 font-bold text-sm">+{att.points}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
