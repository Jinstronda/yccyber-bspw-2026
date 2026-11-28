local parent = {}; parent.__newindex = parent; collectgarbage(); local child = setmetatable({}, parent); child.__newindex = {x = "hello"}; collectgarbage("step"); print(parent.__newindex.x)
