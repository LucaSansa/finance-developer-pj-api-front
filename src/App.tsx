import { createBrowserRouter, RouterProvider, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider, QueryCache, MutationCache } from "@tanstack/react-query";
import { Toaster, toast } from "react-hot-toast";
import { publicRoutes } from "./routes/PublicRoutes";
import { privateRoutes } from "./routes/PrivateRoutes";
import { useSession } from "./stores/session";
import { useEffect, useState } from "react";
import { authRefreshService } from "./services/auth/refresh";
import { getErrorMessage } from "./utils/getErrorMessage";
import axios from "axios";

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => toast.error(getErrorMessage(error)),
  }),
  mutationCache: new MutationCache({
    onError: (error) => {
      if (!axios.isCancel(error)) toast.error(getErrorMessage(error));
    },
  }),
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const router = createBrowserRouter([
  ...publicRoutes,
  ...privateRoutes,
  { path: "/", element: <Navigate to="/dashboard" replace /> },
]);

function App() {
  const {createSession, user} = useSession();
  // começa pronto quando não há user persistido — evita setReady síncrono no efeito
  const [ready, setReady] = useState(() => !user);

  useEffect(() => {
    if (!user) return;

    authRefreshService
      .refresh()
      .then((data) => {
        createSession({ access_token: data.access_token }, user!);
      })
      .catch(() => {
        // cookie ausente ou expirado — usuário precisará fazer login
      })
      .finally(() => setReady(true));
  }, [createSession, user]);

  if (!ready) return null; // ou um spinner global

  return (
    <QueryClientProvider client={queryClient}>
      <Toaster position="top-right" />
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}

export default App;
