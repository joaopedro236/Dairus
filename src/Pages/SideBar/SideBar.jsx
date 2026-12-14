
import { useRef } from "react";
import {
    Home,
    PenSquare,
    UserRound,
    ThumbsUp,
    Search,
    Bell,
    Accessibility as AccessibilityIcon,
    LogOut,
} from "lucide-react";

import Accessibility from "../../Services/Accessibility/Accessibility";
import ThemeButton from "../../Services/ThemeButton/ThemeButton";
import logoutRequisition from "../../Requisitions/logout";
import ProfileAvatar from "../../Components/ProfileAvatar/ProfileAvatar";

import {
    Sidebar as SidebarLayout,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarSeparator,
    SidebarTrigger,
    useSidebar,
} from "@/Components/ui/sidebar";

const navigationItems = [
    { title: "Início", section: "Home", icon: Home },
    { title: "Criar post", section: "CreatePost", icon: PenSquare },
    { title: "Perfil", section: "Profile", icon: UserRound },
    {
        title: "Seus likes e deslikes",
        section: "LikedOrDeslikedPosts",
        icon: ThumbsUp,
    },
    {
        title: "Pesquisar perfis",
        section: "SearchProfiles",
        icon: Search,
    },
    {
        title:'Central de notificação',
        section: 'NotificationCenter',
        icon: Bell
    }
];

export default function Sidebar({
    userInformations,
    activeSection,
    setSection,
    setErrorMessage,
    setAccountExists,
}) {
    const accessibilityRef = useRef(null);
    const { isMobile, setOpenMobile, state } = useSidebar();

    const isCollapsed = !isMobile && state === "collapsed";

    const userName =
        userInformations?.name?.trim() || "Minha conta";

    function navigate(section) {
        setSection(section);
        if (isMobile) setOpenMobile(false);
    }

    const menuButtonClass = isCollapsed
        ? "mx-auto size-10 justify-center px-0"
        : "w-full justify-start gap-3 px-4";

    return (
        <>
            <Accessibility ref={accessibilityRef}  />

            <SidebarLayout collapsible="icon" className="hidden! min-[1024px]:flex!">
                <SidebarHeader className="px-4 py-3">
                    <div
                        className={`flex h-10 w-full items-center ${isCollapsed ? "justify-center" : "justify-between"
                            }`}
                    >
                        {!isCollapsed && (
                            <span className="min-w-0 ml-3! truncate pl-2 text-xl font-semibold tracking-tight">
                                Dairus
                            </span>
                        )}

                        <SidebarTrigger />
                    </div>
                </SidebarHeader>

                <SidebarSeparator />

                <SidebarContent className="!gap-6 !p-4">
                    <SidebarGroup className="!w-full !p-0">
                        {!isCollapsed && (
                            <SidebarGroupLabel className="!px-2 text-sm!">
                                Navegação principal
                            </SidebarGroupLabel>
                        )}

                        <SidebarMenu className="!w-full !gap-2 !px-0">
                            {navigationItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = activeSection === item.section;

                                return (
                                    <SidebarMenuItem key={item.section} className="!w-full">
                                        <SidebarMenuButton
                                            isActive={isActive}
                                            tooltip={item.title}
                                            className={menuButtonClass}
                                            onClick={() => navigate(item.section)}
                                        >
                                            <Icon />
                                            {!isCollapsed && <span>{item.title}</span>}
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroup>

                    <SidebarSeparator />

                    <SidebarGroup className="!w-full !p-0">
                        {!isCollapsed && (
                            <SidebarGroupLabel className="!px-2 text-sm!">
                                Preferências
                            </SidebarGroupLabel>
                        )}

                        <SidebarMenu className="w-full! gap-2! px-0!">
                            <SidebarMenuItem className="w-full!">
                                <SidebarMenuButton
                                    tooltip="Acessibilidade"
                                    className={menuButtonClass}
                                    onClick={() => accessibilityRef.current?.open()}
                                >
                                    <AccessibilityIcon />
                                    {!isCollapsed && <span>Acessibilidade</span>}
                                </SidebarMenuButton>
                            </SidebarMenuItem>

                            <SidebarMenuItem className="w-full!">
                                <ThemeButton variant="sidebar" />
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroup>
                </SidebarContent>

                <SidebarSeparator />

                <SidebarFooter className="!p-4">
                    <div
                        className={`flex min-w-0 items-center rounded-lg ${isCollapsed ? "justify-center p-0" : "gap-3 p-2"
                            }`}
                    >
                        <div className="shrink-0">
                            <ProfileAvatar
                                src={userInformations?.image_url}
                                isOnline
                                alt="Foto do usuário"
                                className="size-9 cursor-pointer"
                                onClick={() => navigate("Profile")}
                            />
                        </div>

                        {!isCollapsed && (
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium">
                                    {userName.split(" ").slice(0, 2).join(" ").substring(0, 15)}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Bem-vindo
                                </p>
                            </div>
                        )}
                    </div>

                    <SidebarMenu className="!w-full !px-0">
                        <SidebarMenuItem className="!w-full">
                            <SidebarMenuButton
                                className={menuButtonClass}
                                tooltip="Sair da sua conta"
                                onClick={() =>
                                    logoutRequisition(
                                        setErrorMessage,
                                        setAccountExists
                                    )
                                }
                            >
                                <LogOut />
                                {!isCollapsed && <span>Sair da sua conta</span>}
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarFooter>
            </SidebarLayout>
        </>
    );
}
