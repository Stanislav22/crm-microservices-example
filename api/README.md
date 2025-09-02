Packages we use:

1) https://github.com/kelektiv/node.bcrypt.js#readme
   For hashing passwords.
2) https://node-postgres.com/
   For working with postgres db
3) https://www.npmjs.com/package/date-and-time
   For working with date
4) https://github.com/nestjs/jwt
   JWT token nest npm package
5) https://www.npmjs.com/package/dotenv
   For reading .env file
6) http://www.passportjs.org/docs/
   Passport package
7) https://www.npmjs.com/package/nestjs-seeder
      DB seeder
      In order to run seeder run the following commands :
      (RUN INTO CONTAINER !) 
      "seed": "node dist/src/seeder.js",
      "seed:refresh": "node dist/seeder --refresh" 
8) For fake data we use faker js plugin
   https://fakerjs.dev/