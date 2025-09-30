import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { ENV } from "../../config/env";

const pool = new Pool({
    connectionString: ENV.DB_URL,
});

export const db = drizzle(pool, {
    logger:
        ENV.NODE_ENV === "development"
            ? {
                  logQuery: (query: string, params: unknown[]) => {
                      console.log("=".repeat(60));
                      console.log("\n\x1b[32m[Drizzle]\x1b[0m\n");
                      console.log(`Query:\n${query}\n`);
                      if (params && params.length > 0) {
                          console.log(
                              `Params:\n${JSON.stringify(params, null, 2)}\n`
                          );
                      }
                      console.log("=".repeat(60));
                  },
              }
            : undefined,
});
