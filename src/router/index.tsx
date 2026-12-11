import { lazy } from "react";
import { IconApps, IconHome, IconCode, IconChartBar, IconDatabase, IconShield, IconLayout, IconTextCaption } from "paper-ink/icons";
import { Navigate, createHashRouter, redirect } from "react-router-dom";
import { wrapRoutesWithAuth } from "@/.utils/access";
import { currentUser, pagesDemo, signIn } from "./routerGuard";
import { getReactRouter } from "@/.utils/routerRender";
const Layout = lazy(() => import("@/layout/Layout"));
const Index = lazy(() => import("@/views/index"));
const UserCurd = lazy(() => import("@/views/UserCurd"));
const NoLayout = lazy(() => import("@/views/NoLayout"));
const ChartExamples = lazy(() => import("@/views/ChartExamples"));
const EBoxUse = lazy(() => import("@/views/EBoxUse"));
const AccessPage = lazy(() => import("@/views/AccessPage"));
const Login = lazy(() => import("@/views/Login"));
const Page403 = lazy(() => import("@/views/403"));
const Page404 = lazy(() => import("@/views/404"));


const EditorDemo = lazy(() => import("@/views/EditorDemo"));
const Router: MasRouter = [
  {
    label: "首页",
    icon: <IconHome aria-hidden />,
    path: "/home",
    element: <Index />,
    access: "admin",
  },
  {
    label: "组件示例",
    icon: <IconApps aria-hidden />,
    path: "/curd",
    children: [
      {
        path: "/curd",
        element: <Navigate to={"/curd/users"} />,
        hideMenu: true,
      },
      {
        label: "用户管理",
        path: "/curd/users",
        icon: <IconApps aria-hidden />,
        element: <UserCurd />,
      },
      { path: "/editor", label: "富文本编辑器", icon: <IconTextCaption aria-hidden />, element: <EditorDemo /> },
      { path: "/charts", label: "图表展示", icon: <IconChartBar aria-hidden />, element: <ChartExamples /> },
    ],
  },

  {
    path: "/development", label: "开发示例", icon: <IconCode aria-hidden />,
    children: [
      { path: "/development", element: <Navigate to="/eBoxUse" replace />, hideMenu: true },
      { path: "/eBoxUse", label: "状态管理", icon: <IconDatabase aria-hidden />, element: <EBoxUse /> },
      { path: "/accessPage", label: "权限控制", icon: <IconShield aria-hidden />, access: "admin", element: <AccessPage /> },
      { path: "/noLayout", label: "独立布局", icon: <IconLayout aria-hidden />, element: <NoLayout /> },
    ],
  },
  {
    path: "/403",
    element: <Page403 />,
    hideMenu: true,
  },
  {
    path: "*",
    element: <Page404 />,
    hideMenu: true,
  },
];

// eslint-disable-next-line react-refresh/only-export-components
export const router = createHashRouter([
  { path: "/login", loader: () => currentUser() ? redirect("/home") : null, element: <Login /> },
  {
    loader: () => {
      if (!currentUser()) {
        if (!pagesDemo) return redirect("/login");
        signIn("演示管理员");
      }
      return null;
    },
    // 同一布局内切换子路由时也检查会话，包括退出后的历史导航。
    shouldRevalidate: () => true,
    element: <Layout />,
    children: [
      { index: true, element: <Navigate to="/home" replace /> },
      ...getReactRouter(wrapRoutesWithAuth(Router)),
    ],
  },
]);
export const RouterIndex = Router;
