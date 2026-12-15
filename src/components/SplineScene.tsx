import React, { Component, ReactNode, Suspense, lazy } from 'react';

const Spline = lazy(() => import('@splinetool/react-spline'));

interface SplineErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface SplineErrorBoundaryState {
  hasError: boolean;
}

class SplineErrorBoundary extends Component<SplineErrorBoundaryProps, SplineErrorBoundaryState> {
  state: SplineErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SplineErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}

export interface SplineSceneProps {
  sceneUrl?: string;
  className?: string;
  onLoad?: (splineApp: any) => void;
}

/**
 * Lazy-loaded interactive 3D Spline wrapper.
 * Supports both hosted https://prod.spline.design/<id>/scene.splinecode URLs
 * and local /assets/*.splinecode files exported from Spline.
 */
export const SplineScene: React.FC<SplineSceneProps> = ({
  sceneUrl,
  className = 'w-full h-full',
  onLoad,
}) => {
  const cleanUrl = sceneUrl?.trim();
  if (!cleanUrl) return null;

  return (
    <SplineErrorBoundary>
      <Suspense fallback={null}>
        <div className={className}>
          <Spline scene={cleanUrl} onLoad={onLoad} />
        </div>
      </Suspense>
    </SplineErrorBoundary>
  );
};
