import { useSettings } from "../contexts/SettingsContext";
import SidebarContent from "./SidebarContent";

const Sidebar = ({ onSettingsClick }) => {
  const { settings } = useSettings();

  const getSidebarClasses = () => {
    if (settings.theme === "light") {
      return {
        aside: "w-full h-full bg-white/90 backdrop-blur-sm p-3 flex flex-col rounded-3xl shadow-float-soft ring-1 ring-gray-200",
      };
    } else {
      return {
        aside: "w-full h-full sidebar-bg-dark p-3 flex flex-col rounded-3xl shadow-float-soft ring-1 ring-white/10",
      };
    }
  };

  const classes = getSidebarClasses();

  return (
    <div className="absolute inset-y-2 left-2 w-72">
      <aside className={classes.aside}>
        <SidebarContent onSettingsClick={onSettingsClick} />
      </aside>
    </div>
  );
};

export default Sidebar;
