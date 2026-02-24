import { useRef, forwardRef, useImperativeHandle } from 'react';
import SignatureCanvas from 'react-signature-canvas';

export interface SignatureRef {
  clear: () => void;
  isEmpty: () => boolean;
  toDataURL: () => string;
}

interface SignaturePadProps {
  onSave?: (dataURL: string) => void;
}

const SignaturePad = forwardRef<SignatureRef, SignaturePadProps>((_props, ref) => {
  const sigCanvas = useRef<SignatureCanvas>(null);

  useImperativeHandle(ref, () => ({
    clear: () => sigCanvas.current?.clear(),
    isEmpty: () => sigCanvas.current?.isEmpty() || false,
    toDataURL: () => sigCanvas.current?.toDataURL() || '',
  }));

  return (
    <div className="border-2 border-gray-300 rounded-lg bg-white">
      <SignatureCanvas
        ref={sigCanvas}
        canvasProps={{
          className: 'signature-canvas w-full h-48',
          style: { width: '100%', height: '200px' },
        }}
        backgroundColor="white"
      />
    </div>
  );
});

SignaturePad.displayName = 'SignaturePad';

export default SignaturePad;
