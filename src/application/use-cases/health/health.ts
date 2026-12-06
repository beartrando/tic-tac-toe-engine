import * as healthProto from "../../../contracts/proto/common/health";
import HealthCheckable from "../../ports/health-check.port";
import AppInfo from "../../ports/app-info.port";

export class HealthUseCase {
    constructor(
        private readonly messageService: HealthCheckable,
        private readonly jobService: HealthCheckable,
        private readonly cacheService: HealthCheckable,
        private readonly appInfo: AppInfo,
    ) {
    }

    async execute(): Promise<healthProto.HealthReport> {
        const [messageOk, jobOk, cacheOk] = await Promise.all([
            this.messageService.check(),
            this.jobService.check(),
            this.cacheService.check()
        ]);

        const components = {
            message: messageOk,
            job: jobOk,
            cache: cacheOk,
        };

        return {
            service: this.appInfo.appName,
            status: this.toHealthStatus(
                Object.values(components).every(Boolean),
            ),
            components: Object.fromEntries(
                Object.entries(components).map(([name, ok]) => [
                    name,
                    this.toHealthStatus(ok),
                ]),
            ),
            timestamp: new Date(),
        };
    }

    private toHealthStatus(ok: boolean): healthProto.HealthStatus {
        return ok
            ? healthProto.HealthStatus.HEALTH_STATUS_OK
            : healthProto.HealthStatus.HEALTH_STATUS_FAIL;
    }
}

export default HealthUseCase;
