import { useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import {
  AuthPanel,
  BasicTemplateView,
  BottomNavigation,
  PromptBuilderView,
  PromptLibraryView,
  PromptTemplateView,
  ProductsView,
  Sidebar,
  TextToolsView,
  ToastStack,
  Topbar,
} from "./components";
import { useFirebaseAuth } from "./firebase";
import {
  useBasicTemplateManager,
  usePromptBuilderManager,
  usePromptLibraryManager,
  usePromptTemplateManager,
  useProductManager,
  useToasts,
} from "./hooks";
import { TemplateViewSwitch, type TemplateDisplayMode } from "./template-views";
import type { RouteView } from "./types";
import { countCharacters, countWords } from "./utils";

type RouteMeta = {
  id: RouteView;
  label: string;
  title: string;
  path: string;
};

const routeMeta: RouteMeta[] = [
  {
    id: "products-tools",
    label: "Products",
    title: "Products",
    path: "/products",
  },
  {
    id: "text-tools",
    label: "Text Transformation",
    title: "Text Transformation",
    path: "/text-tools",
  },
  {
    id: "template-tools",
    label: "Emails",
    title: "Email templates",
    path: "/email-templates",
  },
  {
    id: "dm-template-tools",
    label: "DMs",
    title: "DM templates",
    path: "/dm-templates",
  },
  {
    id: "prompt-library-tools",
    label: "Prompt Library",
    title: "Prompt Library",
    path: "/prompt-library",
  },
  {
    id: "prompt-template-tools",
    label: "Prompt Templates",
    title: "Prompt Templates",
    path: "/prompt-templates",
  },
  {
    id: "gen-ai-prompt-template-tools",
    label: "Gen AI Templates",
    title: "Gen AI Templates",
    path: "/gen-ai-prompts",
  },
  {
    id: "prompt-builder-tools",
    label: "Prompt Builder",
    title: "Prompt Builder",
    path: "/prompt-builder",
  },
];

const templateRouteIds = new Set<RouteView>([
  "template-tools",
  "dm-template-tools",
  "prompt-template-tools",
  "gen-ai-prompt-template-tools",
]);

export function App() {
  const location = useLocation();
  const [sourceText, setSourceText] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [templateViewModes, setTemplateViewModes] = useState<Record<string, TemplateDisplayMode>>({});
  const { pushToast, toasts } = useToasts();
  const authState = useFirebaseAuth();
  const userId = authState.user?.uid ?? null;

  const emailManager = useBasicTemplateManager({
    blankName: "Untitled Email Template",
    collectionName: "emailTemplates",
    hasSubject: true,
    userId,
  });
  const dmManager = useBasicTemplateManager({
    blankName: "Untitled DM Template",
    collectionName: "dmTemplates",
    hasSubject: false,
    userId,
  });
  const promptManager = usePromptTemplateManager({
    blankTitle: "Untitled Prompt Template",
    collectionName: "promptTemplates",
    userId,
  });
  const genAiPromptManager = usePromptTemplateManager({
    blankTitle: "Untitled Gen AI Prompt Template",
    collectionName: "genAiPromptTemplates",
    userId,
  });
  const promptBuilderManager = usePromptBuilderManager({
    userId,
  });
  const promptLibraryManager = usePromptLibraryManager({
    userId,
  });
  const productManager = useProductManager({ userId });

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 820) {
        setSidebarCollapsed(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const activeRoute = useMemo(() => {
    return (
      routeMeta.find((item) =>
        item.path === "/"
          ? location.pathname === "/"
          : location.pathname.startsWith(item.path),
      ) ?? routeMeta[0]
    );
  }, [location.pathname]);

  const topbarMeta = useMemo(() => {
    if (activeRoute.id === "text-tools") {
      return `${countCharacters(sourceText)} characters • ${countWords(sourceText)} words`;
    }
    if (activeRoute.id === "template-tools") {
      return `${emailManager.templates.length} email templates stored`;
    }
    if (activeRoute.id === "dm-template-tools") {
      return `${dmManager.templates.length} dm templates stored`;
    }
    if (activeRoute.id === "prompt-template-tools") {
      return `${promptManager.templates.length} Prompt Templates stored`;
    }
    if (activeRoute.id === "prompt-library-tools") {
      return `${promptLibraryManager.items.length} prompt outputs stored`;
    }
    if (activeRoute.id === "gen-ai-prompt-template-tools") {
      return `${genAiPromptManager.templates.length} Gen AI Templates stored`;
    }
    if (activeRoute.id === "products-tools") {
      return `${productManager.products.length} products stored`;
    }
    return `${promptBuilderManager.totalItems} Prompt Builder items`;
  }, [
    activeRoute.id,
    dmManager.templates.length,
    emailManager.templates.length,
    genAiPromptManager.templates.length,
    promptLibraryManager.items.length,
    promptBuilderManager.totalItems,
    promptManager.templates.length,
    productManager.products.length,
    sourceText,
  ]);

  function toggleSidebar() {
    if (window.innerWidth <= 820) {
      return;
    }
    setSidebarCollapsed((current) => !current);
  }

  function setTemplateViewMode(routeId: RouteView, mode: TemplateDisplayMode) {
    setTemplateViewModes((current) => ({ ...current, [routeId]: mode }));
  }

  return (
    <div className={`page-shell${sidebarCollapsed ? " is-sidebar-collapsed" : ""}`}>
      <Sidebar collapsed={sidebarCollapsed} onToggle={toggleSidebar} />

      <main className="workspace">
        <Topbar
          label={activeRoute.label}
          title={activeRoute.title}
          meta={topbarMeta}
          controls={templateRouteIds.has(activeRoute.id) ? (
            <TemplateViewSwitch
              mode={templateViewModes[activeRoute.id] ?? "browse"}
              onChange={(mode) => setTemplateViewMode(activeRoute.id, mode)}
            />
          ) : undefined}
        >
          <AuthPanel
            authError={authState.authError}
            email={authState.user?.email}
            isConfigured={authState.isFirebaseConfigured}
            isLoading={authState.isAuthLoading}
            onSignIn={authState.signIn}
            onSignOut={authState.signOut}
          />
        </Topbar>

        <Routes>
          <Route
            path="/"
            element={<Navigate to="/prompt-builder" replace />}
          />
          <Route
            path="/products"
            element={<ProductsView manager={productManager} onToast={pushToast} />}
          />
          <Route
            path="/text-tools"
            element={
              <TextToolsView
                sourceText={sourceText}
                onChange={setSourceText}
                onClear={() => setSourceText("")}
              />
            }
          />
          <Route
            path="/email-templates"
            element={
              <BasicTemplateView
                blankName="Welcome Email"
                bodyLabel="Body"
                copyBodyLabel="Copy Body"
                copySubjectLabel="Copy Subject"
                emptySearchMessage="No templates match your search."
                hasSubject
                importFileName="email-templates.json"
                listHeading="Templates"
                manager={emailManager}
                onToast={pushToast}
                onViewModeChange={(mode) => setTemplateViewMode("template-tools", mode)}
                searchPlaceholder="Search templates..."
                sectionLabel="Email Templates"
                shareBodyToGmail
                viewMode={templateViewModes["template-tools"] ?? "browse"}
              />
            }
          />
          <Route
            path="/dm-templates"
            element={
              <BasicTemplateView
                blankName="Intro DM"
                bodyLabel="Message"
                emptySearchMessage="No templates match your search."
                hasSubject={false}
                importFileName="dm-templates.json"
                listHeading="Templates"
                manager={dmManager}
                onToast={pushToast}
                onViewModeChange={(mode) => setTemplateViewMode("dm-template-tools", mode)}
                searchPlaceholder="Search templates..."
                sectionLabel="DM Templates"
                shareBodyToWhatsapp
                viewMode={templateViewModes["dm-template-tools"] ?? "browse"}
              />
            }
          />
          <Route
            path="/prompt-templates"
            element={
              <PromptTemplateView
                blankTitle="Cold Outreach Prompt"
                importFileName="prompt-templates.json"
                manager={promptManager}
                onToast={pushToast}
                onViewModeChange={(mode) => setTemplateViewMode("prompt-template-tools", mode)}
                sectionLabel="Prompt Templates"
                viewMode={templateViewModes["prompt-template-tools"] ?? "browse"}
              />
            }
          />
          <Route
            path="/prompt-library"
            element={
              <PromptLibraryView manager={promptLibraryManager} onToast={pushToast} />
            }
          />
          <Route
            path="/gen-ai-prompts"
            element={
              <PromptTemplateView
                blankTitle="Cold Outreach Prompt"
                importFileName="gen-ai-prompt-templates.json"
                manager={genAiPromptManager}
                onToast={pushToast}
                onViewModeChange={(mode) => setTemplateViewMode("gen-ai-prompt-template-tools", mode)}
                sectionLabel="Gen AI Prompt Templates"
                viewMode={templateViewModes["gen-ai-prompt-template-tools"] ?? "browse"}
              />
            }
          />
          <Route
            path="/prompt-builder"
            element={
              <PromptBuilderView manager={promptBuilderManager} onToast={pushToast} />
            }
          />
          <Route path="*" element={<Navigate to="/prompt-builder" replace />} />
        </Routes>
      </main>

      <ToastStack items={toasts} />
      <BottomNavigation />
    </div>
  );
}
