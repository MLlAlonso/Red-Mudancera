<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Support\Facades\Log;
use App\Modules\DashboardExterno\Middleware\ValidarDashboardApiKey;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )

    ->withMiddleware(function (Middleware $middleware): void {
        // Activa CORS
        $middleware->append(\Illuminate\Http\Middleware\HandleCors::class);
        // Middleware interno (AQUÍ ESTÁ LA CLAVE)
        $middleware->alias([
            'internal.api' => \App\Http\Middleware\InternalApiMiddleware::class,
            'plan.permission' => \App\Http\Middleware\CheckPlanPermission::class,
            'dashboard.api.key' => ValidarDashboardApiKey::class,
        ]);
    })

    ->withSchedule(function ($schedule) {
        Log::info('SCHEDULER FUNCIONANDO');

        // Radar
        $schedule->command('radar:process')->hourly()->between('09:00', '21:00');

        // Suscripciones
        $schedule->command('subscriptions:check')->dailyAt('08:00');

        // Limpieza de verificaciones de email
        $schedule->command('email:clean')->daily();

        // Notificaciones
        $schedule->command('notificaciones:daily-views-summary')->dailyAt('23:59');
        $schedule->command('notificaciones:check-expiring')->hourly();

        // Seguros: procesamiento de correos
        $schedule->command('seguro:procesar-correos')->everyMinute()->withoutOverlapping()->onOneServer();

        // Leads
        $schedule->command('leads:expire')->daily();
    })

    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(fn($request, $exception) => $request->is('api/*') || $request->expectsJson());
    })
    ->create();