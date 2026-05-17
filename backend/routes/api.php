<?php

use App\Http\Controllers\ActivationController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\LabelController;
use App\Http\Controllers\NoteController;
use App\Http\Controllers\NoteImageController;
use App\Http\Controllers\NotePasswordController;
use App\Http\Controllers\PasswordResetController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ShareController;
use Illuminate\Support\Facades\Route;

Route::post('auth/register', [AuthController::class, 'register']);
Route::post('auth/login', [AuthController::class, 'login']);
Route::post('auth/forgot-password', [PasswordResetController::class, 'forgot']);
Route::post('auth/reset-password', [PasswordResetController::class, 'reset']);
Route::post('auth/activate', [ActivationController::class, 'activate']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('auth/me', [AuthController::class, 'me']);
    Route::post('auth/resend-activation', [ActivationController::class, 'resend']);

    Route::get('profile', [ProfileController::class, 'show']);
    Route::post('profile', [ProfileController::class, 'update']);
    Route::post('profile/change-password', [ProfileController::class, 'changePassword']);
    Route::post('profile/preferences', [ProfileController::class, 'updatePreferences']);

    // Notes
    Route::get('notes', [NoteController::class, 'index']);
    Route::post('notes', [NoteController::class, 'store']);
    Route::get('notes/{note}', [NoteController::class, 'show']);
    Route::patch('notes/{note}', [NoteController::class, 'update']);
    Route::delete('notes/{note}', [NoteController::class, 'destroy']);
    Route::post('notes/{note}/pin', [NoteController::class, 'togglePin']);
    Route::post('notes/{note}/labels', [NoteController::class, 'syncLabels']);

    // Note images
    Route::post('notes/{note}/images', [NoteImageController::class, 'store']);
    Route::delete('note-images/{image}', [NoteImageController::class, 'destroy']);

    // Note password protection
    Route::post('notes/{note}/verify-password', [NotePasswordController::class, 'verify']);
    Route::post('notes/{note}/password', [NotePasswordController::class, 'enable']);
    Route::patch('notes/{note}/password', [NotePasswordController::class, 'change']);
    Route::delete('notes/{note}/password', [NotePasswordController::class, 'disable']);

    // Labels
    Route::get('labels', [LabelController::class, 'index']);
    Route::post('labels', [LabelController::class, 'store']);
    Route::patch('labels/{label}', [LabelController::class, 'update']);
    Route::delete('labels/{label}', [LabelController::class, 'destroy']);

    // Sharing
    Route::get('notes/{note}/shares', [ShareController::class, 'list']);
    Route::post('notes/{note}/shares', [ShareController::class, 'store']);
    Route::patch('notes/{note}/shares/{share}', [ShareController::class, 'update']);
    Route::delete('notes/{note}/shares/{share}', [ShareController::class, 'destroy']);
    Route::get('shared-with-me', [ShareController::class, 'incoming']);
    Route::get('shared-with-me/unseen', [ShareController::class, 'unseenCount']);
    Route::post('shared-with-me/seen', [ShareController::class, 'markSeen']);
});
