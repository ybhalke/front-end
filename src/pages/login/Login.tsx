import './Login.css';

const Login = () => {
	return (
		<main className="min-h-screen w-full px-4 py-8 flex items-center justify-center">
			<section className="login-card w-full max-w-md rounded-3xl bg-white p-8 sm:p-10">
				<header className="mb-8">
					<h1 className="login-title text-4xl font-extrabold text-slate-800">Welcome Back</h1>
					<p className="mt-2 text-base text-slate-500">Sign in to your account to continue.</p>
				</header>

				<form className="space-y-5" onSubmit={(event) => event.preventDefault()}>
					<div>
						<label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-600">
							Email Address
						</label>
						<input
							id="email"
							type="email"
							placeholder="name@company.com"
							className="login-input w-full rounded-2xl border-0 px-5 py-4 text-slate-800 placeholder:text-slate-400 focus:outline-none"
						/>
					</div>

					<div>
						<div className="mb-2 flex items-center justify-between">
							<label htmlFor="password" className="block text-sm font-semibold text-slate-600">
								Password
							</label>
							<button type="button" className="text-xs font-bold tracking-wide text-cyan-700 hover:text-cyan-800">
								FORGOT PASSWORD?
							</button>
						</div>
						<input
							id="password"
							type="password"
							placeholder="••••••••"
							className="login-input w-full rounded-2xl border-0 px-5 py-4 text-slate-800 placeholder:text-slate-400 focus:outline-none"
						/>
					</div>

					<button
						type="submit"
						className="w-full rounded-full bg-cyan-800 py-4 text-lg font-bold text-white transition hover:-translate-y-0.5 hover:bg-cyan-700"
					>
						Sign In
					</button>
				</form>

				<div className="my-8 flex items-center gap-4 text-xs font-semibold tracking-[0.28em] text-slate-300">
					<span className="h-px flex-1 bg-slate-200" />
					OR CONTINUE WITH
					<span className="h-px flex-1 bg-slate-200" />
				</div>

				<div className="grid grid-cols-2 gap-4">
					<button
						type="button"
						className="social-btn rounded-2xl border border-slate-200 bg-white py-3 font-semibold text-slate-700 transition hover:-translate-y-0.5"
					>
						<span aria-hidden="true" className="mr-2 inline-block h-5 w-5 rounded-sm bg-blue-600 text-center text-xs leading-5 text-white">
							G
						</span>
						Google
					</button>
					<button
						type="button"
						className="social-btn rounded-2xl border border-slate-200 bg-white py-3 font-semibold text-slate-700 transition hover:-translate-y-0.5"
					>
						<span aria-hidden="true" className="mr-2 inline-block h-5 w-5 text-center text-base leading-5 text-slate-900">
							
						</span>
						Apple
					</button>
				</div>

				<p className="mt-8 text-center text-sm text-slate-500">
					Don&apos;t have an account?{' '}
					<button type="button" className="font-bold text-cyan-700 hover:text-cyan-800">
						Create Account
					</button>
				</p>
			</section>
		</main>
	);
};

export default Login;
