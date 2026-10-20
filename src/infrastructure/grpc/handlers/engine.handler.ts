import * as engineProto from '../../../contracts/proto/engine';
import * as emptyProto from '../../../contracts/proto/common/empty';
import logger from "@shared/logger";
import {extractBattleId, extractTrackId, runInSpan, type MessageLogger} from "@shared/elastic";
import BattleEntity from "../../../domain/battle/battle.entity";
import BattleProtoMapper from "../mappers/battle.proto.mapper";
import BattleMoveProtoMapper from "../mappers/battle-move.proto.mapper";
import BattleLeaveProtoMapper from "../mappers/battle-leave.proto.mapper";
import EngineStream from "../types/engine.stream";
import EngineStreamContainer from "../streams/engine.stream.container";
import BattleService from "../../battle/service";
import BattleStartProtoMapper from "../mappers/battle-start-proto.mapper";
import {BATTLE_CHANNEL_PATH} from "../grpc.constants";

export class EngineHandler {
    constructor(
        private readonly battleService: BattleService,
        private readonly engineStreamContainer: EngineStreamContainer,
        private readonly messageLogger?: MessageLogger,
    ) {
    }

    async battleChannel(call: EngineStream) {

        logger.log('>>> BATTLE CHANNEL RPC RECEIVED');

        this.engineStreamContainer.add(call);

        try {
            // слушаем входящие события от Streaming
            call.on("data", (event: engineProto.BattleRequest) => {
                if (event.ping) {
                    const ping = emptyProto.Empty.create({});
                    call.write(engineProto.BattleResponse.create({ping}));

                    // heartbeat — не логируем, чтобы не заливать индекс

                    return;
                }

                void runInSpan(
                    {
                        battleId: extractBattleId(event),
                        trackId: extractTrackId(event),
                    },
                    async () => {
                        this.messageLogger?.logIn(
                            'grpc',
                            BATTLE_CHANNEL_PATH,
                            event,
                        );

                        try {
                            if (event.create) {
                                const battleEntity: BattleEntity = BattleProtoMapper.toDomain(event.create);
                                await this.battleService.create(battleEntity, event.trackId);
                            } else if (event.start) {
                                const battleStart = BattleStartProtoMapper.toDomain(event.start);
                                await this.battleService.start(battleStart, event.trackId);
                            } else if (event.move) {
                                const battleMove = BattleMoveProtoMapper.toDomain(event.move);
                                await this.battleService.move(battleMove, event.trackId);
                            } else if (event.leave) {
                                const battleLeave = BattleLeaveProtoMapper.toDomain(event.leave);
                                await this.battleService.leave(battleLeave, event.trackId);
                            }
                        } catch (err: any) {
                            console.error("Event error:", err);
                        }
                    },
                );
            });

            call.on("end", () => {
                call.end();
                this.engineStreamContainer.remove(call);
            });

            call.on("error", (err) => {
                this.engineStreamContainer.remove(call);
                console.error("Stream error:", err);
                call.end();
            });

            logger.log('Grpc streaming connection established');
        } catch (err: any) {
            this.engineStreamContainer.remove(call);
            console.error("battleChannel error:", err);
            // callbackError(callback, err);
            call.end();
        }
    }
}

export default EngineHandler;
