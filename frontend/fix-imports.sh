#!/bin/bash

# Fix all store files to use type imports for types
sed -i 's/import { \([^}]*\)PayloadAction\([^}]*\) } from "@reduxjs/toolkit"/import { \1\2 } from "@reduxjs\/toolkit"\nimport type { PayloadAction\3 } from "@reduxjs\/toolkit"/g' src/store/*.ts

# Fix authSlice specifically
sed -i 's/import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs\/toolkit"/import { createSlice, createAsyncThunk } from "@reduxjs\/toolkit"\nimport type { PayloadAction } from "@reduxjs\/toolkit"/g' src/store/authSlice.ts

# Fix tasksSlice 
sed -i 's/import { \(.*\)TaskDTO\(.*\) } from "\.\.\/types\/index"/import { \1\2 } from "..\/types\/index"\nimport type { TaskDTO\3 } from "..\/types\/index"/g' src/store/tasksSlice.ts

# Fix other type imports in pages
sed -i 's/import { \(.*\)AppDispatch, RootState } from "\.\.\/store"/import { \1 } from "..\/store"\nimport type { AppDispatch, RootState } from "..\/store"/g' src/pages/*.tsx

# Fix components
sed -i 's/import { ReactNode } from "react"/import type { ReactNode } from "react"/g' src/components/*.tsx

