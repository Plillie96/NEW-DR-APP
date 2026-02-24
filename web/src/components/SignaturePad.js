import { jsx as _jsx } from "react/jsx-runtime";
import { useRef, forwardRef, useImperativeHandle } from 'react';
import SignatureCanvas from 'react-signature-canvas';
const SignaturePad = forwardRef((_props, ref) => {
    const sigCanvas = useRef(null);
    useImperativeHandle(ref, () => ({
        clear: () => sigCanvas.current?.clear(),
        isEmpty: () => sigCanvas.current?.isEmpty() || false,
        toDataURL: () => sigCanvas.current?.toDataURL() || '',
    }));
    return (_jsx("div", { className: "border-2 border-gray-300 rounded-lg bg-white", children: _jsx(SignatureCanvas, { ref: sigCanvas, canvasProps: {
                className: 'signature-canvas w-full h-48',
                style: { width: '100%', height: '200px' },
            }, backgroundColor: "white" }) }));
});
SignaturePad.displayName = 'SignaturePad';
export default SignaturePad;
