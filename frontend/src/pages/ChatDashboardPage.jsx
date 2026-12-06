import DashboardLayout from "../layouts/DashboardLayout";
import LeftSidebar from "../components/sidebar/LeftSidebar";
import ChatWindow from "../components/chat/ChatWindow";
import RightProfilePanel from "../components/profile/RightProfilePanel";

export default function ChatDashboardPage() {
  return (
    <DashboardLayout
      sidebar={<LeftSidebar />}
      chatWindow={({ onOpenMobileProfile }) => (
        <ChatWindow onOpenMobileProfile={onOpenMobileProfile} />
      )}
      profilePanel={({ onClose } = {}) => <RightProfilePanel onClose={onClose} />}
    />
  );
}
