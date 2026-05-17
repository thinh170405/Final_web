<?php

namespace App\Providers;

use Illuminate\Support\Facades\Broadcast;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Sanctum Bearer-token auth for broadcasting channel authorization.
        Broadcast::resolveAuthenticatedUserUsing(function ($request) {
            return $request->user();
        });
    }
}
