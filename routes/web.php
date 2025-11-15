<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    // Temporarily make dashboard public for testing
    Route::get('dashboard-test', function () {
        return Inertia::render('dashboard');
    })->name('dashboard.test');
});

Route::middleware([])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    // Email Marketing Routes
    Route::get('campaigns', function () {
        return Inertia::render('campaigns');
    })->name('campaigns');

    Route::get('campaigns/create', function () {
        return Inertia::render('campaigns/create');
    })->name('campaigns.create');

    Route::get('campaigns/{id}', function ($id) {
        return Inertia::render('campaigns/show', ['id' => $id]);
    })->name('campaigns.show');

    Route::get('campaigns/{id}/edit', function ($id) {
        return Inertia::render('campaigns/edit', ['id' => $id]);
    })->name('campaigns.edit');

    Route::get('subscribers', function () {
        return Inertia::render('subscribers');
    })->name('subscribers');

    Route::get('subscribers/import', function () {
        return Inertia::render('subscribers/import');
    })->name('subscribers.import');

    Route::get('templates', function () {
        return Inertia::render('templates');
    })->name('templates');

    Route::get('templates/create', function () {
        return Inertia::render('templates/create');
    })->name('templates.create');

    Route::get('analytics', function () {
        return Inertia::render('analytics');
    })->name('analytics');

    Route::get('automation', function () {
        return Inertia::render('automation');
    })->name('automation');

    Route::get('email-settings', function () {
        return Inertia::render('email-settings');
    })->name('email-settings');
});

require __DIR__.'/settings.php';
