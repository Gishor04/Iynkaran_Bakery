import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function Layout({
  activePage,
  onNavigate,
  reportSectionTab,
  onSelectReportSection,
  title,
  subtitle,
  overview,
  currentUser,
  onLogout,
  onRefresh,
  onOpenBanner,
  isPosMode = false,
  children,
}) {
  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={onNavigate}
        reportSectionTab={reportSectionTab}
        onSelectReportSection={onSelectReportSection}
        currentUser={currentUser}
        onLogout={onLogout}
      />
      <div className="main-area">
        <TopBar
          title={title}
          subtitle={subtitle}
          overview={overview}
          currentUser={currentUser}
          onRefresh={onRefresh}
          onOpenBanner={onOpenBanner}
        />
        <main className={`page-content${isPosMode ? ' pos-mode' : ''}`}>{children}</main>
      </div>
    </div>
  );
}
