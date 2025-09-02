import { seeder } from "nestjs-seeder";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PostgresDataSource } from "../data-source";
import DefaultStructureSeeder from "./default.structure.seeder";

async function runSeeder() {
  // Get command line arguments
  const args = process.argv.slice(2);
  let seederPath = args[0];

  try {
    let SeederClass;

    if (seederPath) {
      // If path provided, try to load the custom seeder
      try {
        // Convert relative path to absolute and handle both .ts and .js files
        const absolutePath = require.resolve(process.cwd() + '/' + seederPath);
        SeederClass = require(absolutePath).default;
      } catch (error) {
        console.error(`Failed to load custom seeder from path: ${seederPath}`);
        console.error('Falling back to default seeder');
        SeederClass = DefaultStructureSeeder;
      }
    } else {
      // Use default seeder if no path provided
      SeederClass = DefaultStructureSeeder;
    }

    await seeder(TypeOrmModule.forRoot(PostgresDataSource.options))
      .run([SeederClass]);

  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

runSeeder();