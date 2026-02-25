
import React, { useRef, useEffect, useState } from 'react';
import initCornerstone from '../../utils/dicom/initCornerstone';
import { Loader2, AlertCircle } from 'lucide-react';

interface DicomViewerProps {
  imageId: string; 
  activeTool?: string;
  onMetadataLoaded?: (metadata: any) => void;
  windowWidth?: number;
  windowCenter?: number;
}

export const DicomViewer: React.FC<DicomViewerProps> = ({ 
  imageId, 
  activeTool = 'Wwwc',
  onMetadataLoaded,
  windowWidth,
  windowCenter
}) => {
  const elementRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const setup = async () => {
      await initCornerstone();
      
      if (!elementRef.current) return;
      const element = elementRef.current;
      const { cornerstone, cornerstoneTools } = window;

      if (!cornerstone || !cornerstoneTools) {
        setError('محرك العرض غير متوفر');
        setIsLoading(false);
        return;
      }

      cornerstone.enable(element);

      setIsLoading(true);
      cornerstone.loadImage(imageId)
        .then((image: any) => {
          cornerstone.displayImage(element, image);
          setIsLoading(false);
          
          // إضافة جميع الأدوات المتاحة للمحرك لهذا العنصر
          try {
            const tools = [
              cornerstoneTools.WwwcTool,
              cornerstoneTools.LengthTool,
              cornerstoneTools.PanTool,
              cornerstoneTools.ZoomTool,
              cornerstoneTools.AngleTool,
              cornerstoneTools.RectangleRoiTool,
              cornerstoneTools.MagnifyTool,
              cornerstoneTools.EraserTool
            ];

            tools.forEach(tool => {
              try { cornerstoneTools.addTool(tool); } catch (e) {}
            });

            // تفعيل أداة الـ Pan على الزر الأوسط و Zoom على الزر الأيمن بشكل دائم
            cornerstoneTools.setToolActive('Pan', { mouseButtonMask: 4 });
            cornerstoneTools.setToolActive('Zoom', { mouseButtonMask: 2 });
          } catch (e) {
            console.warn('Error adding tools:', e);
          }

          if (onMetadataLoaded && image.data) {
            onMetadataLoaded(image.data);
          }
        })
        .catch((err: any) => {
          console.error('DICOM Error:', err);
          setError('خطأ في تحميل بيانات DICOM.');
          setIsLoading(false);
        });
    };

    setup();

    const handleResize = () => {
      if (elementRef.current && window.cornerstone) {
        window.cornerstone.resize(elementRef.current);
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (elementRef.current && window.cornerstone) {
        window.cornerstone.disable(elementRef.current);
      }
    };
  }, [imageId]);

  // منطق تبديل الأداة النشطة (Active Tool Logic)
  useEffect(() => {
    if (!elementRef.current || isLoading) return;
    const { cornerstoneTools } = window;
    if (!cornerstoneTools) return;

    // قائمة بالأدوات التي نتحكم بها عبر الزر الأيسر
    const leftClickTools = ['Wwwc', 'Length', 'Pan', 'Zoom', 'Angle', 'RectangleRoi', 'Magnify', 'Eraser'];
    
    // جعل جميع أدوات الزر الأيسر "خاملة" أولاً
    leftClickTools.forEach(tool => {
      cornerstoneTools.setToolPassive(tool);
    });

    // تفعيل الأداة المختارة فقط على الزر الأيسر (Mouse Button 1)
    try {
      cornerstoneTools.setToolActive(activeTool, { mouseButtonMask: 1 });
    } catch (e) {
      console.warn('Failed to set active tool:', activeTool);
    }
  }, [activeTool, isLoading]);

  // تحديث مستويات السطوع والتباين عند اختيار Preset
  useEffect(() => {
    if (!elementRef.current || isLoading || windowWidth === undefined) return;
    const { cornerstone } = window;
    const viewport = cornerstone.getViewport(elementRef.current);
    if (viewport) {
      viewport.voi.windowWidth = windowWidth;
      viewport.voi.windowCenter = windowCenter;
      cornerstone.setViewport(elementRef.current, viewport);
    }
  }, [windowWidth, windowCenter, isLoading]);

  return (
    <div className="relative w-full h-full bg-black flex items-center justify-center overflow-hidden border border-white/5 rounded-xl group cursor-crosshair">
      <div 
        ref={elementRef} 
        className="w-full h-full"
        onContextMenu={(e) => e.preventDefault()}
      />

      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0D1117]/80 backdrop-blur-md z-10">
          <Loader2 className="w-8 h-8 text-[#00D9FF] animate-spin mb-2" />
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-20 p-4 text-center">
          <AlertCircle className="w-8 h-8 text-red-500 mb-2" />
          <p className="text-[10px] text-gray-400">{error}</p>
        </div>
      )}
    </div>
  );
};
