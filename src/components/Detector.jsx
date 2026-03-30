import React, { useEffect, useRef, useState } from 'react';
import * as tf from '@tensorflow/tfjs';
import * as cocossd from '@tensorflow-models/coco-ssd';
import { Camera, CameraOff, AlertTriangle } from 'lucide-react';

const Detector = ({ onInfraction, warningsCount }) => {
  const videoRef = useRef(null);
  const [model, setModel] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState('');
  
  // Throttle events so we don't spam warnings every frame
  const lastInfractionTime = useRef(0);
  const leaveTimeRef = useRef(0);
  const onInfractionRef = useRef(onInfraction);

  useEffect(() => {
    onInfractionRef.current = onInfraction;
  }, [onInfraction]);

  const reportInfraction = (reason) => {
    const now = Date.now();
    if (now - lastInfractionTime.current > 2000) { // Max 1 warning per 2 seconds
      onInfractionRef.current(reason);
      lastInfractionTime.current = now;
    }
  };

  useEffect(() => {
    // Load TensorFlow Model
    const loadModel = async () => {
      try {
        await tf.ready();
        const loadedModel = await cocossd.load();
        setModel(loadedModel);
      } catch (err) {
        console.error("Failed to load coco-ssd", err);
        setError("Failed to load AI model.");
      }
    };
    loadModel();
  }, []);

  useEffect(() => {
    // Setup camera stream
    const setupCamera = async () => {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user' },
          });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            setCameraActive(true);
          }
        } catch (err) {
          console.error("Camera access denied", err);
          setError("Camera permission denied. Please enable camera to proceed.");
        }
      }
    };
    setupCamera();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    let animationId;
    const detectFrame = async () => {
      if (model && videoRef.current && videoRef.current.readyState === 4) {
        const predictions = await model.detect(videoRef.current);
        const phonePrediction = predictions.find(p => p.class === 'cell phone');
        
        if (phonePrediction && phonePrediction.score > 0.6) {
          reportInfraction("Unauthorized object detected (Cell Phone)");
        }
      }
      animationId = requestAnimationFrame(detectFrame);
    };

    if (cameraActive && model) {
      detectFrame();
    }
    return () => cancelAnimationFrame(animationId);
  }, [model, cameraActive]);

  useEffect(() => {
    // Event listeners for window/document level interactions
    const handleVisibilityChange = () => {
      console.log("Visibility changed", document.hidden);
      if (document.hidden) {
        leaveTimeRef.current = Date.now();
        reportInfraction("Candidate navigated away from the assessment tab");
      }
    };

    const handleBlur = () => {
      leaveTimeRef.current = Date.now();
      reportInfraction("Focus lost from application window");
    };

    const handleCopyPaste = (e) => {
      e.preventDefault();
      const action = e.type === 'copy' || e.type === 'cut' ? 'Copying/cutting' : 'Pasting';
      const now = Date.now();
      
      // Pattern detection: Left tab/window within the last 60 seconds and now pasting
      if (e.type === 'paste' && leaveTimeRef.current > 0 && (now - leaveTimeRef.current) < 60000) {
        reportInfraction("Suspicious Pattern: Candidate left window and immediately pasted content");
        leaveTimeRef.current = 0; // Reset after catching pattern
      } else {
        reportInfraction(`${action} content is strictly prohibited`);
      }
    };

    // Use capture phase (true) to intercept events before Monaco Editor stops propagation
    document.addEventListener("visibilitychange", handleVisibilityChange, true);
    window.addEventListener("blur", handleBlur, true);
    document.addEventListener("copy", handleCopyPaste, true);
    document.addEventListener("cut", handleCopyPaste, true);
    document.addEventListener("paste", handleCopyPaste, true);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange, true);
      window.removeEventListener("blur", handleBlur, true);
      document.removeEventListener("copy", handleCopyPaste, true);
      document.removeEventListener("cut", handleCopyPaste, true);
      document.removeEventListener("paste", handleCopyPaste, true);
    };
  }, []);

  return (
    <div className="glass p-5 rounded-2xl flex flex-col gap-4">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-slate-200 flex items-center gap-2">
          {cameraActive ? <Camera className="text-emerald-400" size={18} /> : <CameraOff className="text-red-400" size={18} />}
          Proctoring Feed
        </h3>
        <span className="text-xs font-mono bg-white/10 px-2 py-1 rounded text-slate-300">
          {model ? 'AI Active' : 'Loading AI...'}
        </span>
      </div>

      <div className="relative w-full aspect-video bg-black/50 rounded-xl overflow-hidden border border-white/10 shadow-inner">
        {error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 p-4 text-center">
            <AlertTriangle className="mb-2" size={24} />
            <p className="text-sm">{error}</p>
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover transition-opacity duration-1000 ${cameraActive ? 'opacity-100' : 'opacity-0'}`}
          />
        )}
      </div>
      
      <p className="text-xs text-slate-400 leading-relaxed text-balance">
        Your webcam feed is analyzed locally on your device to ensure assessment integrity. No video is recorded or sent to any server.
      </p>
    </div>
  );
};

export default Detector;
