<?php
use App\Models\User;
use Illuminate\Support\Facades\Hash;

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$email = 'admin@examsaas.com';
$password = 'admin123';

$user = User::where('email', $email)->first();

if (!$user) {
    echo "User NOT found: $email\n";
    // Create it again
    User::create([
        'name' => 'Admin User',
        'email' => $email,
        'password' => Hash::make($password),
    ]);
    echo "User created now.\n";
} else {
    echo "User found: " . $user->email . "\n";
    if (Hash::check($password, $user->password)) {
        echo "Password matches admin123\n";
    } else {
        echo "Password does NOT match admin123. Resetting it...\n";
        $user->password = Hash::make($password);
        $user->save();
        echo "Password reset to admin123.\n";
    }
}
