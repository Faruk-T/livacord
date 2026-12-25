import { useCallback, useMemo } from 'react';
import { useToast } from 'truncgil-uxigl/core';
import type { Participant } from '@domain/entities/Participant';
import type { CreateRoomInput } from '@domain/entities/RoomMember';
import { useRoomAccessModals } from '@presentation/features/moderation/hooks/useRoomAccessModals';
import { useRoomModeration } from '@presentation/features/moderation/hooks/useRoomModeration';
import { useTranslation } from '@presentation/hooks/useTranslation';
import { APP_ROUTE_HASHES } from '@presentation/routing/appRoutes';
import { workspaceFixtures } from '../mocks/workspaceFixtures';
import { resolveRoomLabel } from '../utils/resolveRoomLabel';
import type { DeviceCategory } from '../workspaceTypes';
import { useDirectCall } from './useDirectCall';
import { useScreenShareSpotlight } from './useScreenShareSpotlight';
import { useWorkspaceMockState } from './useWorkspaceMockState';

export function useWorkspaceController() {
  const { t } = useTranslation();
  const { notify } = useToast();
  const roomAccess = useRoomAccessModals();
  const { rooms, checkRoomAccess, handleCreateRoom: createRoom } = roomAccess;
  const state = useWorkspaceMockState(rooms);
  const { selectDevice, selectRoom, leaveRoom } = state;
  const moderation = useRoomModeration();
  const { applyToParticipants, isRoomLocked } = moderation;
  const directCall = useDirectCall();
  const { resetDirectCalls } = directCall;

  const activeRoom = useMemo(
    () => rooms.find((room) => room.id === state.activeRoomId),
    [rooms, state.activeRoomId],
  );

  const participantsByRoom = useMemo(() => {
    const next: Record<string, readonly Participant[]> = {};
    for (const [roomId, list] of Object.entries(workspaceFixtures.participantsByRoom)) {
      next[roomId] = applyToParticipants(roomId, list);
    }
    return next;
  }, [applyToParticipants]);

  const activeParticipants = useMemo(
    () => applyToParticipants(state.activeRoomId, state.activeParticipants),
    [applyToParticipants, state.activeParticipants, state.activeRoomId],
  );

  const roomLabel = activeRoom
    ? resolveRoomLabel(activeRoom, participantsByRoom, workspaceFixtures.roomNameKeys, t)
    : undefined;

  const activeRoomKind = activeRoom?.kind ?? null;
  const activeRoomMembers = roomAccess.getRoomMembers(state.activeRoomId);
  const isCallRoom = activeRoom !== undefined && activeRoom.kind !== 'text';
  const isActiveRoomLocked = isRoomLocked(state.activeRoomId);
  const spotlight = useScreenShareSpotlight(state.screenShares, activeParticipants);
  const isSpotlight = isCallRoom && spotlight.isSpotlight;

  const handleSelectRoom = useCallback(
    (roomId: string) => {
      const targetRoom = rooms.find((room) => room.id === roomId);
      if (targetRoom && !checkRoomAccess(targetRoom)) {
        const targetLabel = resolveRoomLabel(
          targetRoom,
          participantsByRoom,
          workspaceFixtures.roomNameKeys,
          t,
        );
        window.location.hash = `${APP_ROUTE_HASHES.forbidden}?room=${encodeURIComponent(targetLabel)}`;
        return;
      }
      selectRoom(roomId);
    },
    [checkRoomAccess, participantsByRoom, rooms, selectRoom, t],
  );

  const handleSubmitCreateRoom = useCallback(
    (input: CreateRoomInput) => {
      const created = createRoom(input);
      selectRoom(created.id);
    },
    [createRoom, selectRoom],
  );

  const handleSelectDevice = useCallback(
    (category: DeviceCategory, deviceId: string) => {
      selectDevice(category, deviceId);
      const device = workspaceFixtures.devices[category].find((item) => item.id === deviceId);
      if (device) {
        notify({
          title: t('workspace.toast.deviceChangedTitle'),
          description: t('workspace.toast.deviceChanged', { device: device.label }),
          tone: 'info',
        });
      }
    },
    [notify, selectDevice, t],
  );

  const handleLeave = useCallback(() => {
    leaveRoom();
    resetDirectCalls();
    notify({
      title: t('workspace.toast.leftTitle'),
      description: t('workspace.toast.leftMessage'),
      tone: 'success',
    });
  }, [leaveRoom, notify, resetDirectCalls, t]);

  return {
    state,
    moderation,
    roomAccess,
    directCall,
    activeRoom,
    activeRoomMembers,
    participantsByRoom,
    activeParticipants,
    roomLabel,
    activeRoomKind,
    isCallRoom,
    isActiveRoomLocked,
    isSpotlight,
    handleCreateRoom: roomAccess.openCreateRoom,
    handleSelectRoom,
    handleSubmitCreateRoom,
    handleSelectDevice,
    handleLeave,
  };
}
