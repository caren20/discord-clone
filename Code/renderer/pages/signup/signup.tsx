import {
  Button,
  Container,
  FormControl,
  InputLabel,
  Link,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import { styled } from '@mui/system';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useCallback, useState } from 'react';
import { toast } from "react-toastify";
import { User as StreamUser } from 'stream-chat';
import { auth, db } from '../../lib/firebase';
import { useRouter } from 'next/router';

const Background = styled('div')({
  backgroundImage: 'url(/assets/backgroundSignUp.jpg)',
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  height: '140vh',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
});

const CustomPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  backgroundColor: '#2C2F33',
  color: 'white',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  maxWidth: '400px',
  margin: 'auto',
  marginTop: theme.spacing(10),
  marginBottom: theme.spacing(5),
}));

const CustomButton = styled(Button)({
  backgroundColor: '#5865F2',
  '&:hover': {
    backgroundColor: '#7289DA',
  },
});

const CustomFormControl = styled(FormControl)({
  minWidth: 105,
  marginRight: 8,
  '&:last-child': {
    marginRight: 0,
  },
});

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const SignUpPage = () => {
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [dob, setDob] = useState({ day: '', month: '', year: '' });
  const [status] = useState('');
  const [profilepicture] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleEmailChange = useCallback((e) => setEmail(e.target.value), []);
  const handleDisplayNameChange = useCallback((e) => setDisplayName(e.target.value), []);
  const handleUsernameChange = useCallback((e) => setUsername(e.target.value), []);
  const handlePasswordChange = useCallback((e) => setPassword(e.target.value), []);
  const handleDobChange = useCallback((field) => (e) => setDob({ ...dob, [field]: e.target.value }), [dob]);

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      if (user) {
        await setDoc(doc(db, "Users", user.uid), {
          email: user.email,
          displayName,
          username,
          dob,
          status,
          profilepicture
        });

        await handleStreamChatRegistration(user.uid, user.email);
        toast.success("User Registered Successfully!", { position: "top-center" });
        router.push('/login/login');
      }
    } catch (error) {
      console.error("Error signing up:", error);
      setError(error.message);
    }
  };

  const handleStreamChatRegistration = async (userId: string, email: string) => {
    try {
      const userDoc = await getDoc(doc(db, 'Users', userId));
      if (!userDoc.exists()) {
        console.error('User not found in Firestore');
        return;
      }

      const userData = userDoc.data();
      if (!userData?.streamRegistered) {
        await registerUser(userId, email);
      }
      await getUserToken(userId, email);
    } catch (error) {
      console.error('Error handling Stream Chat registration:', error);
    }
  };

  const registerUser = async (userId: string, email: string) => {
    try {
      console.log('Registering user with:', { userId, email });
      const response = await fetch('/api/registerUser', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId, email, password: 'defaultPassword' }), // Ensure you include all required fields
      });
      const result = await response.json();
      console.log('User registered on Stream:', result);
    } catch (error) {
      console.error('Error registering user on Stream:', error);
    }
  };

  const getUserToken = async (userId: string, userName: string) => {
    try {
      const response = await fetch('/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      });
      const responseBody = await response.json();
      const token = responseBody.token;

      if (!token) {
        console.error("Couldn't retrieve token.");
        return;
      }

      const user: StreamUser = {
        id: userId,
        name: userName,
        image: `https://getstream.io/random_png/?id=${userId}&name=${userName}`,
      };

      // Optionally, set the state in the appropriate component if needed
      // Example:
      // setMyState({
      //   apiKey: apiKey,
      //   user: user,
      //   token: token,
      // });
    } catch (error) {
      console.error('Error getting user token:', error);
    }
  };

  const generateYears = useCallback(() => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear - 5; i >= 1950; i--) {
      years.push(i);
    }
    return years;
  }, []);

  return (
    <Background>
      <Container component="main" maxWidth="xs">
        <CustomPaper elevation={1}>
          <Typography component="h1" variant="h5" sx={{ marginBottom: 3 }}>
            Create an account
          </Typography>
          {error && <Typography color="error">{error}</Typography>}
          <form onSubmit={handleSignUp} className="space-y-4 w-full">
            <TextField
              fullWidth
              required
              variant="filled"
              label="Email"
              value={email}
              onChange={handleEmailChange}
              InputLabelProps={{ style: { color: '#99AAB5' } }}
              InputProps={{ style: { color: 'white', backgroundColor: '#23272A' } }}
              sx={{ marginBottom: 2 }}
            />
            <TextField
              fullWidth
              required
              variant="filled"
              label="Display Name"
              value={displayName}
              onChange={handleDisplayNameChange}
              InputLabelProps={{ style: { color: '#99AAB5' } }}
              InputProps={{ style: { color: 'white', backgroundColor: '#23272A' } }}
              sx={{ marginBottom: 2 }}
            />
            <TextField
              fullWidth
              required
              variant="filled"
              label="Username"
              value={username}
              onChange={handleUsernameChange}
              InputLabelProps={{ style: { color: '#99AAB5' } }}
              InputProps={{ style: { color: 'white', backgroundColor: '#23272A' } }}
              sx={{ marginBottom: 2 }}
            />
            <TextField
              fullWidth
              required
              variant="filled"
              label="Password"
              type="password"
              value={password}
              onChange={handlePasswordChange}
              InputLabelProps={{ style: { color: '#99AAB5' } }}
              InputProps={{ style: { color: 'white', backgroundColor: '#23272A' } }}
              sx={{ marginBottom: 3 }}
            />
            <div className="flex justify-between mb-3">
              <CustomFormControl variant="filled">
                <InputLabel sx={{ color: '#99AAB5' }}>Month</InputLabel>
                <Select
                  value={dob.month}
                  onChange={handleDobChange('month')}
                  label="Month"
                  sx={{ color: 'white', backgroundColor: '#23272A' }}
                  MenuProps={{
                    PaperProps: {
                      sx: {
                        backgroundColor: '#2C2F33',
                        color: 'white',
                      }
                    }
                  }}
                >
                  <MenuItem value="">
                  </MenuItem>
                  {months.map((month, index) => (
                    <MenuItem key={index + 1} value={index + 1}>
                      {month}
                    </MenuItem>
                  ))}
                </Select>
              </CustomFormControl>
              <CustomFormControl variant="filled">
                <InputLabel sx={{ color: '#99AAB5' }}>Day</InputLabel>
                <Select
                  value={dob.day}
                  onChange={handleDobChange('day')}
                  label="Day"
                  sx={{ color: 'white', backgroundColor: '#23272A' }}
                  MenuProps={{
                    PaperProps: {
                      sx: {
                        backgroundColor: '#2C2F33',
                        color: 'white',
                      }
                    }
                  }}
                >
                  <MenuItem value="">
                  </MenuItem>
                  {[...Array(31)].map((_, i) => (
                    <MenuItem key={i + 1} value={i + 1}>
                      {i + 1}
                    </MenuItem>
                  ))}
                </Select>
              </CustomFormControl>
              <CustomFormControl variant="filled">
                <InputLabel sx={{ color: '#99AAB5' }}>Year</InputLabel>
                <Select
                  value={dob.year}
                  onChange={handleDobChange('year')}
                  label="Year"
                  sx={{ color: 'white', backgroundColor: '#23272A' }}
                  MenuProps={{
                    PaperProps: {
                      sx: {
                        backgroundColor: '#2C2F33',
                        color: 'white',
                      }
                    }
                  }}
                >
                  <MenuItem value="">
                  </MenuItem>
                  {generateYears().map((year) => (
                    <MenuItem key={year} value={year}>
                      {year}
                    </MenuItem>
                  ))}
                </Select>
              </CustomFormControl>
            </div>
            <br></br>
            <CustomButton type="submit" fullWidth variant="contained">
              Continue
            </CustomButton>
            <Typography variant="body2" align="center" sx={{ marginTop: 2, color: '#99AAB5' }}>
              By registering, you agree to Discord's <Link href="#" color="primary">Terms of Service</Link> and <Link href="#" color="primary">Privacy Policy</Link>.
            </Typography>
            <Typography variant="body2" align="center" sx={{ marginTop: 2, color: '#99AAB5' }}>
              Already have an account? <Link href="/login/login" color="primary">Log In</Link>
            </Typography>
          </form>
        </CustomPaper>
      </Container>
    </Background>
  );
};

export default SignUpPage;
