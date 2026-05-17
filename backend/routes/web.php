<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Broadcast;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json(['app' => 'NoteApp API', 'status' => 'ok']);
});

// Sanctum-aware broadcast auth at a custom path so it doesn't conflict
// with the auto-registered /broadcasting/auth (which uses default web guard).
Route::post('/api/broadcasting/auth', function (Request $request) {
    $user = $request->user('sanctum');
    if (!$user) abort(401);
    $request->setUserResolver(fn () => $user);
    return Broadcast::auth($request);
})->middleware('auth:sanctum');
