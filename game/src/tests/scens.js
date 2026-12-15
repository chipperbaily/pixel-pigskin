/* the full suite's short scenario set (Gameplay #139): node scens.js = node scen/scen.js short */
process.argv=[process.argv[0],require('path').join(__dirname,'scen','scen.js'),'short'];require('./scen/scen.js');
