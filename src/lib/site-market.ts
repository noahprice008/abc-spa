import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { marketForHost, type HostMarket } from "@/lib/market-host";

export { marketForHost };

/** The market of the domain being served: read from the request on the server, from the address bar in the browser. */
export const getSiteMarket = createIsomorphicFn()
  .server((): HostMarket => {
    return marketForHost(getRequestHeader("x-forwarded-host") ?? getRequestHeader("host"));
  })
  .client((): HostMarket => marketForHost(window.location.hostname));
