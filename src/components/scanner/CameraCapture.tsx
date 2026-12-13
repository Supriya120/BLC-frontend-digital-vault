import { useEffect, useRef, useState } from 'react'
import { Camera, X, AlertTriangle } from 'lucide-react'

/**
 * Self-contained camera capture UI. Requests the device camera on mount,
 * shows a live preview with a document-guide frame, and hands back a
 * captured photo as a File. Used by the death-certificate scanner and by
 * the general vault upload flow (insurance policies, property papers,
 * certificates, etc.) so any document type can be scanned with a phone
 * camera instead of requiring a pre-existing file.
 */
export function CameraCapture({
  onCapture,
  onCancel,
  fileNamePrefix = 'scanned-document',
}: {
  onCapture: (file: File) => void
  onCancel: () => void
  fileNamePrefix?: string
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' } })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) videoRef.current.srcObject = stream
      })
      .catch(() => {
        setError('Could not access the camera. Please check permissions, or upload a file instead.')
      })

    return () => {
      cancelled = true
      streamRef.current?.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }, [])

  function capture() {
    const video = videoRef.current
    if (!video || !video.videoWidth) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d')?.drawImage(video, 0, 0)
    canvas.toBlob((blob) => {
      if (!blob) return
      streamRef.current?.getTracks().forEach((t) => t.stop())
      onCapture(new File([blob], `${fileNamePrefix}-${Date.now()}.jpg`, { type: 'image/jpeg' }))
    }, 'image/jpeg', 0.92)
  }

  if (error) {
    return (
      <div className="flex flex-col items-center text-center gap-3 py-4">
        <AlertTriangle size={22} className="text-rejected" />
        <p className="text-sm text-rejected">{error}</p>
        <button type="button" className="btn-secondary" onClick={onCancel}>Back</button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-full max-w-sm rounded-sm overflow-hidden bg-ink">
        <video ref={videoRef} autoPlay playsInline muted className="w-full aspect-[3/4] object-cover" />
        <div className="absolute inset-4 border-2 border-parchment/60 rounded-sm pointer-events-none" />
      </div>
      <div className="flex gap-3">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          <X size={16} /> Cancel
        </button>
        <button type="button" className="btn-primary" onClick={capture}>
          <Camera size={16} /> Capture
        </button>
      </div>
    </div>
  )
}
