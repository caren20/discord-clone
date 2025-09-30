import { useEffect, useState } from "react";
import { StreamVideoClient } from "@stream-io/video-react-sdk";
import { UseClientProps } from "./useClient";

export const useVideoClient = ({
  apiKey,
  user,
  tokenOrProvider,
}: UseClientProps): StreamVideoClient | undefined => {
  const [videoClient, setVideoClient] = useState<StreamVideoClient>();

  useEffect(() => {
    const client = new StreamVideoClient(apiKey);
    let didUserConnectInterrupt = false;

    client.connectUser(user, tokenOrProvider)
      .then(() => {
        if (!didUserConnectInterrupt) {
          setVideoClient(client);
        }
      })
      .catch(error => {
        console.error("Failed to connect user to Stream Video Client:", error);
      });

    return () => {
      didUserConnectInterrupt = true;
      setVideoClient(undefined);
      client.disconnectUser()
        .catch(error => {
          console.error("Failed to disconnect user from Stream Video Client:", error);
        });
    };
  }, [apiKey, user, tokenOrProvider]);

  return videoClient;
};