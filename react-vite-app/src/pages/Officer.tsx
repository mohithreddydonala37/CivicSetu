import OfficerPanel from '../components/OfficerPanel';
import ErrorBoundary from '../components/ErrorBoundary';

export default function Officer() {
  return (
    <ErrorBoundary sectionName="Officer Panel">
      <OfficerPanel />
    </ErrorBoundary>
  );
}
