import { useSettings } from "../../contexts/SettingsContext";

const SettingsNav = ({ activeSection, setActiveSection }) => {
  const { settings } = useSettings();
  const navItems = [
    { id: "profile", label: "Profile" },
    { id: "appearance", label: "Appearance" },
    { id: "privacy", label: "Privacy" },
    { id: "notifications", label: "Notifications", hasChevron: true },
    { id: "billing", label: "Billing", hasChevron: true },
  ];

  const getNavClasses = () => {
    if (settings.theme === "light") {
      return {
        aside: "w-1/4 bg-gray-50 p-6 border-r border-gray-200",
        title: "text-sm font-bold tracking-widest uppercase text-gray-500",
        navItem: "text-gray-700 hover:bg-gray-200",
      };
    } else if (settings.theme === "black") {
      return {
        aside: "w-1/4 bg-gray-950 p-6 border-r border-gray-800",
        title: "text-sm font-bold tracking-widest uppercase text-gray-400",
        navItem: "text-gray-300 hover:bg-gray-800",
      };
    } else {
      return {
        aside: "w-1/4 bg-gray-900/50 p-6 border-r border-gray-700",
        title: "text-sm font-bold tracking-widest uppercase text-gray-400",
        navItem: "text-gray-300 hover:bg-gray-700",
      };
    }
  };

  const classes = getNavClasses();

  return (
    <aside className={classes.aside}>
      <div className="flex items-center gap-2 mb-10">
        <div className="flex gap-1.5">
          <span className="w-3 h-3 bg-red-500 rounded-full"></span>
          <span className="w-3 h-3 bg-yellow-400 rounded-full"></span>
          <span className="w-3 h-3 bg-green-500 rounded-full"></span>
        </div>
      </div>
      <h2 className={`${classes.title} mb-6`}>
        Settings
      </h2>
      <nav className="space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveSection(item.id)}
            className={`settings-nav-item w-full flex items-center ${
              item.hasChevron ? "justify-between" : ""
            } px-4 py-2.5 rounded-lg ${
              activeSection === item.id
                ? "bg-primary text-white font-semibold shadow-sm"
                : `${classes.navItem} transition-colors`
            }`}
          >
            <span>{item.label}</span>
            {item.hasChevron && (
              <span
                className={`material-symbols-outlined text-base ${
                  activeSection === item.id 
                    ? "text-white" 
                    : settings.theme === "light"
                    ? "text-gray-500"
                    : "text-gray-400"
                }`}
              >
                chevron_right
              </span>
            )}
          </button>
        ))}
      </nav>
    </aside>
  );
};

export default SettingsNav;

