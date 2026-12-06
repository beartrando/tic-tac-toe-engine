import BattleEntity from "../battle.entity";
import BattleLeave from "../value-objects/battle-leave.vo";
import BattleStatus from "../value-objects/battle-status.vo";
import BattleStatusEnum from "../enums/battle-status.enum";

/**
 * Выход игрока из боя.
 * - До старта (Created/Matched/Ready) бой отменяется без победителя.
 * - Во время игры вышедший проигрывает, победа — сопернику.
 * Вышедший — тот, кто прислал leave, а не тот, чей сейчас ход.
 */
export class BattleLeaveOperation {
    execute(
        entity: BattleEntity,
        leave: BattleLeave,
    ): BattleEntity {
        // проверка, что игрок из этого боя (иначе — ошибка)
        entity.playerIds.opponentOf(leave.profileId);

        if (!entity.status.equals(BattleStatus.create(BattleStatusEnum.Started))) {
            return entity.cancel();
        }

        return entity.leave(leave.profileId);
    }
}

export default BattleLeaveOperation;
