import {
  CheckSquare,
  ChevronRight,
  Database,
  Download,
  HelpCircle,
  History,
  MessageSquare,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink } from "react-router-dom";
import { usePreferencesStore } from "../../core/preferences/preferencesStore";
import { cn } from "../../utils/cn";
import { IconButton } from "../ui/IconButton";
import { ListSection } from "../ui/SettingsRows";
import { registerOverlay } from "../ui/overlayStack";
import motion from "../ui/OverlayMotion.module.scss";

export interface ProfileDrawerProps {
  open: boolean;
  onClose: () => void;
  onInstallApp?: () => void;
  canInstallApp?: boolean;
}

interface DrawerItemProps {
  to: string;
  label: string;
  icon: LucideIcon;
  onClick: () => void;
}

function DrawerItem({ to, label, icon: Icon, onClick }: DrawerItemProps) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        cn(
          "flex min-h-12 items-center gap-3 rounded-[12px] px-3 text-[14.5px] font-medium no-underline transition-colors",
          isActive
            ? "bg-[var(--qz-surface-muted)] text-[var(--qz-text)]"
            : "text-[var(--qz-text)] hover:bg-[var(--qz-surface-muted)]",
        )
      }
    >
      <Icon
        size={19}
        strokeWidth={1.9}
        className="shrink-0 text-[var(--qz-text-secondary)]"
      />
      <span className="min-w-0 flex-1">{label}</span>
      <ChevronRight
        size={16}
        className="shrink-0 text-[var(--qz-text-secondary)]"
      />
    </NavLink>
  );
}

function DrawerSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--qz-text-secondary)]">
        {title}
      </h2>
      <ListSection>
        <div className="space-y-0.5 p-1">{children}</div>
      </ListSection>
    </section>
  );
}

export function ProfileDrawer({
  open,
  onClose,
  onInstallApp,
  canInstallApp = false,
}: ProfileDrawerProps) {
  const { t } = useTranslation();
  const displayName = usePreferencesStore((s) => s.profileDisplayName);
  const avatarDataUrl = usePreferencesStore((s) => s.profileAvatarDataUrl);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const token = Symbol("profile-drawer");
    return registerOverlay(token, () => onCloseRef.current());
  }, [open]);

  if (!open) return null;

  const initial = (displayName.trim()[0] ?? "Q").toUpperCase();

  return (
    <div
      className={cn("fixed inset-0 z-50 flex bg-[var(--qz-overlay)]", motion.backdrop)}
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t("profile.menu.dialogLabel")}
        className={cn("k-ios flex h-full w-[304px] max-w-[88vw] flex-col border-r border-[var(--qz-border)] bg-[var(--qz-bg)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pt-[env(safe-area-inset-top)] text-[var(--qz-text)] shadow-2xl sm:w-[320px]", motion.drawer)}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex min-h-[76px] items-center gap-3 border-b border-[var(--qz-border)] px-4 py-3">
          <Link
            to="/profile"
            onClick={onClose}
            className="flex min-w-0 flex-1 items-center gap-3 no-underline"
          >
            {avatarDataUrl ? (
              <img
                src={avatarDataUrl}
                alt=""
                className="h-11 w-11 shrink-0 rounded-full border border-[var(--qz-border)] object-cover"
              />
            ) : (
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--qz-primary)] text-[18px] font-bold text-[var(--qz-primary-contrast)]">
                {initial}
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-semibold text-[var(--qz-text)]">
                {displayName}
              </span>
              <span className="mt-0.5 block text-[12px] text-[var(--qz-text-secondary)]">
                {t("profile.menu.learnerProfile")}
              </span>
            </span>
          </Link>
          <IconButton
            type="button"
            aria-label={t("profile.menu.close")}
            onClick={onClose}
            className="!h-11 !w-11 !shrink-0 !rounded-full !p-0"
          >
            <X size={19} />
          </IconButton>
        </header>

        <nav
          aria-label={t("profile.menu.dialogLabel")}
          className="flex-1 space-y-6 overflow-y-auto px-4 py-5"
        >
          <DrawerSection title={t("profile.menu.dataProgress")}>
            <DrawerItem
              to="/backup"
              label={t("profile.menu.backup")}
              icon={Database}
              onClick={onClose}
            />
            <DrawerItem
              to="/history"
              label={t("profile.menu.history")}
              icon={History}
              onClick={onClose}
            />
            <DrawerItem
              to="/known"
              label={t("profile.menu.known")}
              icon={CheckSquare}
              onClick={onClose}
            />
          </DrawerSection>

          <DrawerSection title={t("profile.menu.support")}>
            <DrawerItem
              to="/help"
              label={t("profile.menu.help")}
              icon={HelpCircle}
              onClick={onClose}
            />
            {canInstallApp && onInstallApp && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onInstallApp();
                }}
                className="flex min-h-12 w-full items-center gap-3 rounded-[12px] px-3 text-left text-[14.5px] font-medium text-[var(--qz-text)] hover:bg-[var(--qz-surface-muted)]"
              >
                <Download
                  size={19}
                  strokeWidth={1.9}
                  className="shrink-0 text-[var(--qz-text-secondary)]"
                />
                <span className="flex-1">{t("profile.menu.install")}</span>
              </button>
            )}
            <a
              href={`mailto:feedback@quanzi.app?subject=${encodeURIComponent(t("profile.menu.feedbackSubject"))}`}
              onClick={onClose}
              className="flex min-h-12 items-center gap-3 rounded-[12px] px-3 text-[14.5px] font-medium text-[var(--qz-text)] no-underline hover:bg-[var(--qz-surface-muted)]"
            >
              <MessageSquare
                size={19}
                strokeWidth={1.9}
                className="shrink-0 text-[var(--qz-text-secondary)]"
              />
              <span className="flex-1">{t("profile.menu.feedback")}</span>
              <ChevronRight
                size={16}
                className="shrink-0 text-[var(--qz-text-secondary)]"
              />
            </a>
          </DrawerSection>
        </nav>
      </aside>
      <button
        className="min-w-0 flex-1 cursor-default"
        aria-label={t("profile.menu.close")}
        onClick={onClose}
      />
    </div>
  );
}
